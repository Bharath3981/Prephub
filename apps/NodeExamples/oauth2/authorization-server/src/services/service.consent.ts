// The consent step: the user has logged in, and now says what the app may do.
import { env } from "../config/env.js";
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
import * as consentRepo from "../repos/repo.consent.js";
import { buildCodeRedirect, buildErrorRedirect } from "../utils/util.redirect.js";
import { issueCode } from "./service.authorization-code.js";
import { findClient } from "./service.oauth-client.js";

// The scopes in plain words, for the consent page.
const SCOPE_DESCRIPTIONS: Record<string, string> = {
  openid: "Confirm who you are",
  profile: "Your name",
  email: "Your email address",
};

export const describeScopes = (scope: string): string[] =>
  scope
    .split(" ")
    .filter(Boolean)
    .map((name) => SCOPE_DESCRIPTIONS[name] ?? name);

export type DecisionResult =
  // unknown or too old
  | { kind: "expired" }
  // the request exists, but nobody has logged in for it: the consent form was sent without the password step
  | { kind: "not-signed-in" }
  // the user said no: send them back to the app with an error
  | { kind: "denied"; redirectUrl: string }
  // the form did not carry a valid answer
  | { kind: "invalid" }
  // the user said yes: send them back to the app with an authorization code
  | { kind: "allowed"; redirectUrl: string };

export async function decide(input: { requestId: string | null; decision: string | null; remember: boolean }): Promise<DecisionResult> {
  const found = input.requestId ? await authorizationRequestRepo.find(input.requestId) : null;
  if (!input.requestId || !found) return { kind: "expired" };

  // Only a request that went through the password check may be decided. Otherwise anybody could skip the login by
  // sending the consent form directly.
  if (found.userId === null) return { kind: "not-signed-in" };

  if (input.decision !== "allow" && input.decision !== "deny") return { kind: "invalid" };

  // `take` gets the request AND deletes it in one statement: a request is used once, whatever the answer is. When two
  // clicks bring the same request id at the same moment, only one of them gets the request; the other gets null.
  const request = await authorizationRequestRepo.take(input.requestId);
  if (!request || request.userId === null) return { kind: "expired" };

  if (input.decision === "deny") {
    return { kind: "denied", redirectUrl: buildErrorRedirect(request.redirectUri, "access_denied", "The user denied the request.", request.state) };
  }

  // The app could have been switched off while the user was thinking.
  if (!(await findClient(request.clientId))) return { kind: "expired" };

  // "Remember my choice": next time the person logs in to this app, the screen is skipped (unless the app asks for more).
  // Only an Allow is ever remembered. A Deny is not, and it does not undo an earlier Allow.
  if (input.remember) await consentRepo.remember(request.userId, request.clientId, consentRepo.toScopeList(request.scope));

  const code = await issueCode({ ...request, userId: request.userId });
  return { kind: "allowed", redirectUrl: buildCodeRedirect(request.redirectUri, code, request.state, env.issuer) };
}

// Called right after a good password. If the person has ALREADY allowed this app everything it asks for now, there is nothing
// to ask: the code is issued at once and the screen is skipped. Returns the address to send the browser to, or null when the
// consent screen has to be shown.
//   - prompt=consent (forceConsent) always shows the screen.
//   - if the app asks for something the person never allowed (a NEW scope), the screen is shown again.
//   - the password was still checked: remembered consent is not a login, it only spares the "Allow?" question.
export async function autoApprove(requestId: string): Promise<{ redirectUrl: string } | null> {
  const found = await authorizationRequestRepo.find(requestId);
  if (!found || found.userId === null || found.forceConsent) return null;
  if (!(await consentRepo.covers(found.userId, found.clientId, consentRepo.toScopeList(found.scope)))) return null;

  // the same single statement as in decide(): the request is taken once, so two clicks cannot make two codes
  const request = await authorizationRequestRepo.take(requestId);
  if (!request || request.userId === null) return null;
  if (!(await findClient(request.clientId))) return null;

  const code = await issueCode({ ...request, userId: request.userId });
  return { redirectUrl: buildCodeRedirect(request.redirectUri, code, request.state, env.issuer) };
}
