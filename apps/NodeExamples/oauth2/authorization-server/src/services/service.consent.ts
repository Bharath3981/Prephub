// The consent step: the user has logged in, and now says what the app may do.
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
import { findClient } from "./service.oauth-client.js";
import { buildErrorRedirect } from "../utils/util.redirect.js";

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
  // the user said yes. (The next step turns this into an authorization code; for now we only get this far.)
  | { kind: "allowed"; clientName: string };

export async function decide(input: { requestId: string | null; decision: string | null }): Promise<DecisionResult> {
  const request = input.requestId ? authorizationRequestRepo.find(input.requestId) : null;
  const client = request ? await findClient(request.clientId) : null;
  if (!input.requestId || !request || !client) return { kind: "expired" };

  // Only a request that went through the password check may be decided. Otherwise anybody could skip the login by
  // sending the consent form directly.
  if (request.userId === null) return { kind: "not-signed-in" };

  if (input.decision === "deny") {
    authorizationRequestRepo.remove(input.requestId); // a request is used once
    return { kind: "denied", redirectUrl: buildErrorRedirect(request.redirectUri, "access_denied", "The user denied the request.", request.state) };
  }
  if (input.decision === "allow") {
    return { kind: "allowed", clientName: client.name };
  }
  return { kind: "invalid" };
}
