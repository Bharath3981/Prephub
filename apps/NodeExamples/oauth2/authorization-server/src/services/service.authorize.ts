// Checks the request that an app sends to /authorize. A service knows nothing about HTTP:
// it takes the query values and returns what should happen (see AuthorizeResult).
//
// THE ORDER MATTERS. An error can only be sent back to the app (a redirect) once we KNOW the app and its address are
// real. Until then the only safe thing is to show an error page to the user. Otherwise /authorize would become an
// "open redirector": anybody could send users to any address through our server.
import type { AuthorizeResult, RawQuery } from "../dtos/dto.authorize.js";
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
import { readText } from "../utils/util.input.js";
import { buildErrorRedirect } from "../utils/util.redirect.js";
import * as oauthClientService from "./service.oauth-client.js";

// The values of `prompt` we know (see the check in validate). Also published in the discovery document.
export const PROMPT_VALUES = ["login", "consent", "none"];

// PKCE with SHA-256 always gives 43 characters of base64url.
const CODE_CHALLENGE = /^[A-Za-z0-9_-]{43}$/;

const redirectWithError = (redirectUri: string, error: string, description: string, state: string | null): AuthorizeResult => ({
  kind: "redirect-error",
  redirectUrl: buildErrorRedirect(redirectUri, error, description, state),
});

export async function validate(query: RawQuery): Promise<AuthorizeResult> {
  // ---- 1. Who is asking? Until this and the next check pass, NEVER redirect. ----
  const clientId = readText(query, "client_id", 100);
  if (!clientId) return { kind: "error-page", message: "The request has no valid client_id." };

  const client = await oauthClientService.findClient(clientId);
  if (!client) return { kind: "error-page", message: "This application is not registered." };

  // ---- 2. Where may the answer go? An exact match with a registered address. ----
  const redirectUri = readText(query, "redirect_uri", 2000);
  if (!redirectUri || !oauthClientService.isRedirectUriAllowed(client, redirectUri)) {
    return { kind: "error-page", message: "The redirect address is not registered for this application." };
  }

  // ---- From here the app and its address are known: errors go back to the app. ----
  const state = readText(query, "state", 512);

  // only the authorization code flow exists here (no "token", which would put the token in the address bar)
  if (query.response_type !== "code") {
    return redirectWithError(redirectUri, "unsupported_response_type", "Only response_type=code is supported.", state);
  }

  // `state` is a random value the app made; we hand it back unchanged and the app checks it. It protects the app
  // against CSRF on the callback, so we insist on it.
  if (!state) {
    return redirectWithError(redirectUri, "invalid_request", "The state parameter is required.", null);
  }

  const scope = readText(query, "scope", 500);
  if (!scope || !oauthClientService.areScopesAllowed(client, scope)) {
    return redirectWithError(redirectUri, "invalid_scope", "The scope is missing or not allowed for this application.", state);
  }

  // PKCE is required, and only the SHA-256 method: "plain" would give the secret away in the address.
  const codeChallenge = readText(query, "code_challenge", 200);
  if (!codeChallenge || !CODE_CHALLENGE.test(codeChallenge) || query.code_challenge_method !== "S256") {
    return redirectWithError(redirectUri, "invalid_request", "PKCE is required: send a code_challenge with code_challenge_method=S256.", state);
  }

  // `nonce` is optional (OpenID Connect). If it is there it must be sane.
  const nonce = query.nonce === undefined ? null : readText(query, "nonce", 512);
  if (query.nonce !== undefined && !nonce) {
    return redirectWithError(redirectUri, "invalid_request", "The nonce is not valid.", state);
  }

  // `prompt` (OpenID Connect): what the app wants us to do about the screens. Space-separated words:
  //   login    show the sign-in page. We always do (this server keeps no sign-in session), so it changes nothing.
  //   consent  show the consent screen even if the person has already allowed everything.
  //   none     show NO screen at all. We cannot sign anybody in without a page, so the honest answer is "login_required".
  const promptText = query.prompt === undefined ? null : readText(query, "prompt", 50);
  if (query.prompt !== undefined && !promptText) {
    return redirectWithError(redirectUri, "invalid_request", "The prompt is not valid.", state);
  }
  const prompts = promptText ? promptText.split(" ") : [];
  if (!prompts.every((value) => PROMPT_VALUES.includes(value)) || (prompts.includes("none") && prompts.length > 1)) {
    return redirectWithError(redirectUri, "invalid_request", "Supported prompt values: login, consent, none (alone).", state);
  }
  if (prompts.includes("none")) {
    return redirectWithError(redirectUri, "login_required", "The user has to sign in, which needs a page.", state);
  }
  const forceConsent = prompts.includes("consent");

  // ---- Everything is fine: keep the request and show the login page. ----
  const requestId = await authorizationRequestRepo.create({ clientId, redirectUri, scope, state, codeChallenge, nonce, forceConsent });
  return { kind: "login", requestId, clientName: client.name };
}
