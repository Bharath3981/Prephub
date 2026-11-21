// The login of this app. A service knows nothing about HTTP: it takes plain values and returns plain values.
import type { ProviderConfig } from "../config/env.js";
import { LoginFailure } from "../errors/error.app.js";
import * as appUserRepo from "../repos/repo.app-user.js";
import * as loginAttemptRepo from "../repos/repo.login-attempt.js";
import * as sessionRepo from "../repos/repo.session.js";
import { safeEqual } from "../utils/util.compare.js";
import { safeReturnTo } from "../utils/util.return-to.js";
import { exchangeCode, fetchUserInfo, validateIdToken } from "./service.oauth-exchange.js";
import { getProviderMetadata } from "./service.oauth-provider.js";
import { createCodeChallenge, createCodeVerifier, randomToken } from "./service.pkce.js";

export interface StartedLogin {
  attemptId: string; // goes into the cookie
  redirectUrl: string; // where the browser is sent: the authorization server's /authorize
}

// The user pressed "Log in with <provider>". We make this login's random values, keep them (with the name of the provider),
// and build the address of that provider's /authorize.
export async function startLogin(provider: ProviderConfig, returnTo: unknown): Promise<StartedLogin> {
  // Ask the authorization server where its endpoints are BEFORE we keep anything: if it is down there is nothing to clean up.
  const metadata = await getProviderMetadata(provider);

  const attemptId = randomToken(); // identifies this login in the cookie
  const state = randomToken(); // comes back unchanged in the callback address: it proves the answer belongs to OUR request
  const nonce = randomToken(); // comes back inside the ID token: it proves the token was made for THIS login
  const codeVerifier = createCodeVerifier(); // PKCE: stays on the server; only its hash goes into the address

  await loginAttemptRepo.create(attemptId, { provider: provider.id, state, nonce, codeVerifier, returnTo: safeReturnTo(returnTo) });

  const url = new URL(metadata.authorization_endpoint);
  url.searchParams.set("response_type", "code"); // the authorization code flow
  url.searchParams.set("client_id", provider.clientId);
  url.searchParams.set("redirect_uri", provider.redirectUri); // must be exactly the address registered for this app
  url.searchParams.set("scope", provider.scope);
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", createCodeChallenge(codeVerifier)); // the HASH of the verifier, never the verifier
  url.searchParams.set("code_challenge_method", "S256");

  return { attemptId, redirectUrl: url.toString() };
}

// What the authorization server put into the address it sent the user back to.
export interface CallbackQuery {
  code: string | null;
  state: string | null;
  iss: string | null;
  error: string | null;
}

export interface FinishedLogin {
  sessionId: string; // goes into the cookie
  returnTo: string; // the page of OUR app to open now
}

// The user is back from the authorization server. Every check below must pass, in this order; the first one that fails
// ends the login with a LoginFailure (the controller sends the user to our login page). Nothing is created before the end.
export async function finishLogin(provider: ProviderConfig, attemptId: string | null, query: CallbackQuery): Promise<FinishedLogin> {
  // 1. Which login is this? The cookie tells. `take` also DELETES the attempt, so a callback address can only be used ONCE:
  //    pressing "back" and reusing it, or a replay, finds nothing.
  const attempt = attemptId ? await loginAttemptRepo.take(attemptId) : null;
  if (!attempt) throw new LoginFailure("login_failed", "no login in progress (no cookie, expired, or already used)");

  // 1b. Which provider STARTED this login? The answer must come to that provider's callback address. If a login started with
  //     one provider is finished at the other's address, a code of one provider would be handed to the other (a mix-up).
  if (attempt.provider !== provider.id) {
    throw new LoginFailure("state_mismatch", `the login was started with ${attempt.provider}, but the answer came to the ${provider.id} callback`);
  }

  // 2. Did the user say no, or did the authorization server refuse? It tells us in the address.
  if (query.error) {
    throw new LoginFailure(query.error === "access_denied" ? "access_denied" : "login_failed", `the authorization server answered error=${query.error.slice(0, 40)}`);
  }

  // 3. state: the value WE made at the start must come back unchanged. If it does not, this callback was not started by our
  //    login (somebody tries to log OUR browser into THEIR account: login CSRF).
  if (!query.state || !safeEqual(query.state, attempt.state)) throw new LoginFailure("state_mismatch", "state does not match");

  // 4. iss: WHICH authorization server answered (RFC 9207). An app that works with several can be tricked into sending the
  //    code of one to another (a "mix-up" attack). When the answer names an issuer it must be THIS provider's. When it names
  //    none, that is fine only for a provider that never sends it (Google): ours always does, so for it, none is refused.
  const issuerOk = query.iss === null ? !provider.issParameter : query.iss === provider.issuer;
  if (!issuerOk) throw new LoginFailure("invalid_response", "the callback names another issuer, or none");

  if (!query.code) throw new LoginFailure("invalid_response", "no code in the callback");

  // 5. trade the code for tokens (with the secret and the PKCE verifier), then check what we got
  const tokens = await exchangeCode(provider, query.code, attempt.codeVerifier);
  const idClaims = await validateIdToken(provider, tokens.idToken, tokens.accessToken, attempt.nonce);
  const userInfo = await fetchUserInfo(provider, tokens.accessToken, idClaims.sub);

  // 6. the person: found by (issuer, sub), or created now. Never by email.
  const name = userInfo.name ?? idClaims.name ?? userInfo.email ?? idClaims.email ?? idClaims.sub;
  const picture = userInfo.picture ?? idClaims.picture; // only a usable https address (see usablePicture); null when there is none
  const user = await appUserRepo.upsertFromLogin({ issuer: provider.issuer, sub: idClaims.sub, name, email: userInfo.email ?? idClaims.email, picture });

  // 7. our OWN session. The access token did its job and is dropped. The refresh token is kept (encrypted), with the time the
  //    access token ends: after that, a request asks the authorization server if this login is still good.
  //    Only a token of OUR OWN authorization server is kept: the check "is this login still good?" asks that server, so a token
  //    of another provider (Google, if it ever sent one) must not be stored where that check would send it to the wrong place.
  const sessionId = await sessionRepo.create(
    user.id,
    provider.id === "local" && tokens.refreshToken && tokens.expiresIn
      ? { refreshToken: tokens.refreshToken, accessExpiresAt: new Date(Date.now() + tokens.expiresIn * 1000) }
      : undefined,
  );
  return { sessionId, returnTo: attempt.returnTo };
}

// Ends the session of this cookie. The same answer whether there was such a session or not, so logging out can be repeated.
export async function logout(sessionId: string | null): Promise<void> {
  if (sessionId) await sessionRepo.revoke(sessionId);
}
