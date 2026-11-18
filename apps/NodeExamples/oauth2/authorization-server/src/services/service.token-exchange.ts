// POST /token with grant_type=authorization_code: the app trades the code for tokens.
// A service knows nothing about HTTP: it takes plain values and returns what should happen.
//
// The checks, in order. Each failure gives one of the standard error codes and a plain message.
//   1. is it the grant we support?              2. is it a known app with the right secret?
//   3. is the request complete?                 4. is the code good (unknown, expired, or already used)?
//   5. is it the SAME app, redirect address and PKCE verifier as at /authorize?       6. is the user still allowed?
import type { TokenErrorCode, TokenRequest, TokenResult } from "../dtos/dto.token.js";
import * as authorizationCodeRepo from "../repos/repo.authorization-code.js";
import * as refreshTokenRepo from "../repos/repo.refresh-token.js";
import * as userRepo from "../repos/repo.user.js";
import { env } from "../config/env.js";
import { findClient, verifyClientSecret } from "./service.oauth-client.js";
import { isWellFormedVerifier, verifyCodeVerifier } from "./service.pkce.js";
import { issueRefreshToken, signAccessToken, signIdToken } from "./service.token.js";

const fail = (status: 400 | 401, error: TokenErrorCode, description: string): TokenResult => ({
  kind: "error",
  status,
  error,
  description,
});

// One message for every problem with the code, so a caller cannot tell "never existed" from "already used".
const BAD_CODE = "The authorization code is invalid, expired or already used.";

// Who is asking? The app proves it with its secret (we only keep a hash of it). null: not a known app, or a wrong secret.
async function authenticateClient(request: TokenRequest) {
  const client = request.clientAuth ? await findClient(request.clientAuth.clientId) : null;
  return client && request.clientAuth && verifyClientSecret(client, request.clientAuth.clientSecret) ? client : null;
}

export async function exchangeCode(request: TokenRequest): Promise<TokenResult> {
  // 1. the grant
  if (!request.grantType) return fail(400, "invalid_request", "grant_type is required.");
  if (request.grantType !== "authorization_code") {
    return fail(400, "unsupported_grant_type", "grant_type must be authorization_code or refresh_token.");
  }

  // 2. who is asking?
  const client = await authenticateClient(request);
  if (!client) return fail(401, "invalid_client", "Client authentication failed.");

  // 3. is the request complete? The code verifier must also LOOK right, before the code is used up.
  if (!request.code) return fail(400, "invalid_request", "code is required.");
  if (!request.redirectUri) return fail(400, "invalid_request", "redirect_uri is required.");
  if (!request.codeVerifier || !isWellFormedVerifier(request.codeVerifier)) {
    return fail(400, "invalid_request", "code_verifier is required (43 to 128 characters: letters, digits and - . _ ~).");
  }

  // 4. the code: used up by this call. Unknown, expired or already used: refuse. An already used code means a REPLAY:
  //    either the app or a thief has a copy, so every token that was issued from it is cancelled too.
  const consumed = await authorizationCodeRepo.consume(request.code);
  if (consumed.kind === "reused") {
    await refreshTokenRepo.revokeFamily(consumed.codeHash);
    return fail(400, "invalid_grant", BAD_CODE);
  }
  if (consumed.kind !== "ok") return fail(400, "invalid_grant", BAD_CODE);
  const { grant, codeHash } = consumed;

  // 5. the code must be redeemed by the app it was made for, with the same redirect address, and with the verifier that
  //    belongs to the challenge. (The code is already used up, so a wrong guess cannot be repeated.)
  if (grant.clientId !== client.clientId) return fail(400, "invalid_grant", BAD_CODE);
  if (grant.redirectUri !== request.redirectUri) return fail(400, "invalid_grant", "redirect_uri does not match the authorization request.");
  if (!verifyCodeVerifier(request.codeVerifier, grant.codeChallenge)) return fail(400, "invalid_grant", "code_verifier does not match the code_challenge.");

  // 6. the person may have been switched off since they logged in
  const user = await userRepo.findById(grant.userId);
  if (!user || user.disabled) return fail(400, "invalid_grant", BAD_CODE);

  // 7. the tokens
  const subject = { userId: user.id, name: user.name, email: user.email };
  const accessToken = await signAccessToken(subject, client.clientId, grant.scope);
  const idToken = grant.scope.split(" ").includes("openid") ? await signIdToken(subject, client.clientId, grant.scope, grant.nonce, accessToken) : undefined;
  const refreshToken = await issueRefreshToken(user.id, client.clientId, grant.scope, codeHash);

  return {
    kind: "ok",
    response: {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: env.accessTokenTtlSeconds,
      refresh_token: refreshToken,
      ...(idToken ? { id_token: idToken } : {}),
      scope: grant.scope,
    },
  };
}

// One message for every problem with the refresh token, so a caller cannot tell "never existed" from "expired" or "already used".
const BAD_REFRESH_TOKEN = "The refresh token is invalid, expired or already used.";

// POST /token with grant_type=refresh_token: the app trades a refresh token for a new access token, without the user.
//   1. the grant   2. the app   3. is the request complete?   4. the token: used up by this call (a second use = theft)
//   5. the SAME app as when it was issued   6. the scope: the same or smaller   7. is the user still allowed?
//   8. new access token + a NEW refresh token (rotation). No ID token: nobody logged in just now.
export async function refreshTokens(request: TokenRequest): Promise<TokenResult> {
  // 1. the grant
  if (request.grantType !== "refresh_token") return fail(400, "unsupported_grant_type", "grant_type must be refresh_token.");

  // 2. who is asking?
  const client = await authenticateClient(request);
  if (!client) return fail(401, "invalid_client", "Client authentication failed.");

  // 3. is the request complete?
  if (!request.refreshToken) return fail(400, "invalid_request", "refresh_token is required.");

  // 4. the token: used up by this call. Unknown, expired, revoked or already used: refuse. An already used token means a
  //    REPLAY: either the app or a thief has a copy, so the whole family is cancelled, including the token that replaced it.
  const consumed = await refreshTokenRepo.consume(request.refreshToken);
  if (consumed.kind === "reused") {
    await refreshTokenRepo.revokeFamily(consumed.grant.familyId);
    return fail(400, "invalid_grant", BAD_REFRESH_TOKEN);
  }
  if (consumed.kind !== "ok") return fail(400, "invalid_grant", BAD_REFRESH_TOKEN);
  const { grant } = consumed;

  // 5. only the app it was issued to may use it
  if (grant.clientId !== client.clientId) return fail(400, "invalid_grant", BAD_REFRESH_TOKEN);

  // 6. the scope may only get SMALLER than what the user allowed. (The token is already used up, so an app that asks for too
  //    much has to start again: that is a mistake in the app, not something to retry.)
  const original = grant.scope.split(" ");
  const requested = request.scope ? request.scope.split(" ").filter(Boolean) : original;
  if (requested.length === 0 || !requested.every((name) => original.includes(name))) {
    return fail(400, "invalid_scope", "The requested scope is larger than the scope that was granted.");
  }
  const scope = requested.join(" ");

  // 7. the person may have been switched off since they logged in: then nothing of theirs may keep working
  const user = await userRepo.findById(grant.userId);
  if (!user || user.disabled) {
    await refreshTokenRepo.revokeFamily(grant.familyId);
    return fail(400, "invalid_grant", BAD_REFRESH_TOKEN);
  }

  // 8. the tokens. The new refresh token keeps the ORIGINAL scope (so the app can ask for more later, up to what was allowed)
  //    and the original limit (using tokens never extends a login).
  const subject = { userId: user.id, name: user.name, email: user.email };
  const accessToken = await signAccessToken(subject, client.clientId, scope);
  const refreshToken = await issueRefreshToken(user.id, client.clientId, grant.scope, grant.familyId, grant.expiresAt);

  return {
    kind: "ok",
    response: {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: env.accessTokenTtlSeconds,
      refresh_token: refreshToken,
      scope,
    },
  };
}
