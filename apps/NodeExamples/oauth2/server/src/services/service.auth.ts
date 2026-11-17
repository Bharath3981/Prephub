// The login of this app. A service knows nothing about HTTP: it takes plain values and returns plain values.
import { env } from "../config/env.js";
import * as loginAttemptRepo from "../repos/repo.login-attempt.js";
import { safeReturnTo } from "../utils/util.return-to.js";
import { getProviderMetadata } from "./service.oauth-provider.js";
import { createCodeChallenge, createCodeVerifier, randomToken } from "./service.pkce.js";

export interface StartedLogin {
  attemptId: string; // goes into the cookie
  redirectUrl: string; // where the browser is sent: the authorization server's /authorize
}

// The user pressed "Log in". We make this login's random values, keep them, and build the address of /authorize.
export async function startLogin(returnTo: unknown): Promise<StartedLogin> {
  // Ask the authorization server where its endpoints are BEFORE we keep anything: if it is down there is nothing to clean up.
  const metadata = await getProviderMetadata();

  const attemptId = randomToken(); // identifies this login in the cookie
  const state = randomToken(); // comes back unchanged in the callback address: it proves the answer belongs to OUR request
  const nonce = randomToken(); // comes back inside the ID token: it proves the token was made for THIS login
  const codeVerifier = createCodeVerifier(); // PKCE: stays on the server; only its hash goes into the address

  await loginAttemptRepo.create(attemptId, { state, nonce, codeVerifier, returnTo: safeReturnTo(returnTo) });

  const url = new URL(metadata.authorization_endpoint);
  url.searchParams.set("response_type", "code"); // the authorization code flow
  url.searchParams.set("client_id", env.oauth.clientId);
  url.searchParams.set("redirect_uri", env.oauth.redirectUri); // must be exactly the address registered for this app
  url.searchParams.set("scope", env.oauth.scope);
  url.searchParams.set("state", state);
  url.searchParams.set("nonce", nonce);
  url.searchParams.set("code_challenge", createCodeChallenge(codeVerifier)); // the HASH of the verifier, never the verifier
  url.searchParams.set("code_challenge_method", "S256");

  return { attemptId, redirectUrl: url.toString() };
}
