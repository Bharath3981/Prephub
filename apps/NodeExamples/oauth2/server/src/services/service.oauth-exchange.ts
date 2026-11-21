// The three things this app asks the authorization server for, after the user comes back with a code:
//   1. exchangeCode     trade the code for tokens                           (back channel: server to server)
//   2. validateIdToken  check the ID token: is it genuine, for us, and for THIS login?
//   3. fetchUserInfo    ask who the access token belongs to, and compare
// A service knows nothing about our own HTTP requests. Anything that goes wrong is a LoginFailure.
// Every function takes the PROVIDER it talks to (our own authorization server, or Google): its address, our client id and
// secret there, and the redirect address registered with it.
import { createHash } from "node:crypto";
import { jwtVerify } from "jose";
import type { ProviderConfig } from "../config/env.js";
import { LoginFailure } from "../errors/error.app.js";
import { safeEqual } from "../utils/util.compare.js";
import { getJwks, getProviderMetadata } from "./service.oauth-provider.js";

const REQUEST_TIMEOUT_MS = 5_000;
const MAX_ANSWER_BYTES = 100_000;

export interface Tokens {
  accessToken: string;
  idToken: string;
  refreshToken: string | null; // null: the authorization server did not issue one (the session then never refreshes)
  expiresIn: number | null; // seconds the access token lives; null when not told
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

// Reads a JSON answer from the authorization server. Never follows a redirect, never waits for ever, never reads a huge body.
async function postOrGetJson(url: string, init: RequestInit): Promise<{ status: number; body: unknown }> {
  let response: Response;
  let text: string;
  try {
    response = await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), redirect: "error" });
    text = await response.text();
  } catch {
    throw new LoginFailure("provider_unavailable", `no answer from ${new URL(url).pathname}`);
  }
  if (text.length > MAX_ANSWER_BYTES) throw new LoginFailure("invalid_response", "the answer is too large");
  try {
    return { status: response.status, body: JSON.parse(text) };
  } catch {
    return { status: response.status, body: null };
  }
}

// client_secret_basic: "Authorization: Basic base64(client_id:client_secret)", both parts form-encoded first
const basicAuthorization = (provider: ProviderConfig): string =>
  `Basic ${Buffer.from(`${encodeURIComponent(provider.clientId)}:${encodeURIComponent(provider.clientSecret)}`).toString("base64")}`;

// 1. The code is traded for tokens. This call goes DIRECTLY from our server to the authorization server (never through the
//    browser), and it carries what the browser never sees: our client secret and the PKCE code_verifier.
export async function exchangeCode(provider: ProviderConfig, code: string, codeVerifier: string): Promise<Tokens> {
  const { token_endpoint } = await getProviderMetadata(provider);

  const { status, body } = await postOrGetJson(token_endpoint, {
    method: "POST",
    headers: { Authorization: basicAuthorization(provider), "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: provider.redirectUri, // the same address as in the first request
      code_verifier: codeVerifier,
    }),
  });

  if (status !== 200 || !isRecord(body)) {
    const error = isRecord(body) && typeof body.error === "string" ? body.error.slice(0, 40) : "no error code";
    throw new LoginFailure("login_failed", `the token endpoint answered ${status} (${error})`);
  }
  const { access_token, id_token, token_type, refresh_token, expires_in } = body;
  // refresh_token and expires_in are optional, but when they are there they must be of the right type
  const refreshOk = refresh_token === undefined || (typeof refresh_token === "string" && refresh_token.length > 0 && refresh_token.length <= 500);
  const expiresOk = expires_in === undefined || (typeof expires_in === "number" && Number.isFinite(expires_in) && expires_in > 0);
  if (!refreshOk || !expiresOk) throw new LoginFailure("invalid_response", "the token answer is incomplete");
  if (typeof access_token !== "string" || typeof id_token !== "string" || typeof token_type !== "string" || token_type.toLowerCase() !== "bearer") {
    throw new LoginFailure("invalid_response", "the token answer is incomplete");
  }
  return {
    accessToken: access_token,
    idToken: id_token,
    refreshToken: typeof refresh_token === "string" ? refresh_token : null,
    expiresIn: typeof expires_in === "number" ? expires_in : null,
  };
}

// What the authorization server answered when we asked for a new access token.
export type RefreshResult =
  // the login is still good. `refreshToken` is the NEW one (the old one is now used up): the caller must keep it.
  | { kind: "ok"; refreshToken: string; accessExpiresAt: Date }
  // the authorization server says this login is OVER (the person was switched off, the tokens were revoked, or the token
  // was used twice). The only answer that may end a session.
  | { kind: "rejected" }
  // we do not know: it is down, too slow, or answered something strange. NOT a reason to log anybody out.
  | { kind: "unavailable" };

// 4. Later, with the refresh token: "is this login still good? give me a new access token". The same back channel and the
//    same client authentication as exchangeCode, but no user is involved. It never throws: the caller decides what each
//    of the three answers means for the session.
export async function refreshTokens(provider: ProviderConfig, refreshToken: string): Promise<RefreshResult> {
  try {
    const { token_endpoint } = await getProviderMetadata(provider);
    const { status, body } = await postOrGetJson(token_endpoint, {
      method: "POST",
      headers: { Authorization: basicAuthorization(provider), "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    });

    if (status === 200 && isRecord(body)) {
      const { access_token, refresh_token, expires_in } = body;
      // The standard lets a server skip rotation, then the old token stays valid: keep it.
      const newToken = refresh_token === undefined ? refreshToken : refresh_token;
      if (typeof access_token === "string" && typeof newToken === "string" && newToken.length > 0 && newToken.length <= 500 && typeof expires_in === "number" && Number.isFinite(expires_in) && expires_in > 0) {
        return { kind: "ok", refreshToken: newToken, accessExpiresAt: new Date(Date.now() + expires_in * 1000) };
      }
      return { kind: "unavailable" };
    }

    // invalid_grant is the ONE answer that means "this login is over". Anything else (our own wrong secret, a server error,
    // a bad answer) is a problem somewhere that is not the person's.
    if (status === 400 && isRecord(body) && body.error === "invalid_grant") return { kind: "rejected" };
    return { kind: "unavailable" };
  } catch {
    return { kind: "unavailable" }; // no answer, or the discovery document could not be read
  }
}

export interface IdTokenClaims {
  sub: string;
  name: string | null;
  email: string | null;
  picture: string | null; // the address of the person's picture, when the provider sends a usable one (Google does)
}

// The `picture` claim is an address that comes from ANOTHER server, so it is not trusted. We keep it only when it is an https
// address with no user name or password in it and of a sensible length (the same rule as the database column), and the page
// uses it only as the source of an image: it is never shown as HTML, downloaded or followed by this server.
const MAX_PICTURE_LENGTH = 500;
export function usablePicture(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > MAX_PICTURE_LENGTH) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username !== "" || url.password !== "") return null;
    return url.href.length <= MAX_PICTURE_LENGTH ? url.href : null; // the normal form of the address (lower-case scheme and host)
  } catch {
    return null;
  }
}

// 2. The ID token says who logged in. Before we believe it:
//    - the SIGNATURE must be right, made with one of the authorization server's published keys (RS256 only)
//    - `iss` must be our authorization server, and `aud` must be OUR client id (a token made for another app is refused)
//    - it must not be expired, and must have sub, iat, exp and nonce
//    - the `nonce` must be the one WE made for this login: otherwise it is a token from some other login (a replay)
//    - `at_hash`, when present, must match the access token that came with it
export async function validateIdToken(provider: ProviderConfig, idToken: string, accessToken: string, expectedNonce: string): Promise<IdTokenClaims> {
  let payload;
  try {
    ({ payload } = await jwtVerify(idToken, await getJwks(provider), {
      algorithms: ["RS256"],
      issuer: provider.issuer,
      audience: provider.clientId,
      requiredClaims: ["sub", "iat", "exp", "nonce"],
      clockTolerance: 5, // seconds: two servers' clocks are never exactly equal
    }));
  } catch (error) {
    if (error instanceof LoginFailure) throw error;
    // The key list did not answer, or answered with an error: that is the authorization server's problem, not a bad token.
    // jose reports those with these codes (a non-200 answer is a generic JOSEError); a network failure is a TypeError.
    const code = error instanceof Error && "code" in error ? String(error.code) : "";
    const keyListProblem =
      error instanceof TypeError ||
      code === "ERR_JWKS_TIMEOUT" ||
      code === "ERR_JWKS_INVALID" ||
      (code === "ERR_JOSE_GENERIC" && error instanceof Error && error.message.includes("JSON Web Key Set"));
    if (keyListProblem) throw new LoginFailure("provider_unavailable", `the key list is unavailable (${code || "network"})`);
    throw new LoginFailure("invalid_response", `the ID token is not valid (${error instanceof Error ? error.name : "error"})`);
  }

  if (typeof payload.sub !== "string" || payload.sub.length === 0 || payload.sub.length > 255) {
    throw new LoginFailure("invalid_response", "the ID token has no usable sub");
  }
  if (typeof payload.nonce !== "string" || !safeEqual(payload.nonce, expectedNonce)) {
    throw new LoginFailure("invalid_response", "the ID token nonce does not match this login");
  }
  if (payload.at_hash !== undefined) {
    const expected = createHash("sha256").update(accessToken).digest().subarray(0, 16).toString("base64url");
    if (typeof payload.at_hash !== "string" || !safeEqual(payload.at_hash, expected)) {
      throw new LoginFailure("invalid_response", "the ID token does not belong to this access token");
    }
  }

  const text = (value: unknown, max: number): string | null => (typeof value === "string" && value.length > 0 && value.length <= max ? value : null);
  return { sub: payload.sub, name: text(payload.name, 200), email: text(payload.email, 320), picture: usablePicture(payload.picture) };
}

// 3. The access token is used once: we ask the authorization server who it belongs to. The answer's `sub` must be the SAME
//    as the ID token's (OpenID Connect Core 5.3.2), otherwise the two tokens describe different people.
export async function fetchUserInfo(provider: ProviderConfig, accessToken: string, expectedSub: string): Promise<{ name: string | null; email: string | null; picture: string | null }> {
  const { userinfo_endpoint } = await getProviderMetadata(provider);
  const { status, body } = await postOrGetJson(userinfo_endpoint, { headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" } });

  if (status !== 200 || !isRecord(body)) throw new LoginFailure("login_failed", `the userinfo endpoint answered ${status}`);
  if (typeof body.sub !== "string" || !safeEqual(body.sub, expectedSub)) {
    throw new LoginFailure("invalid_response", "userinfo and the ID token name different people");
  }
  const text = (value: unknown, max: number): string | null => (typeof value === "string" && value.length > 0 && value.length <= max ? value : null);
  return { name: text(body.name, 200), email: text(body.email, 320), picture: usablePicture(body.picture) };
}
