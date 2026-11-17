// The consent step: the user has logged in, and now says what the app may do.
import { env } from "../config/env.js";
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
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

export async function decide(input: { requestId: string | null; decision: string | null }): Promise<DecisionResult> {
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

  const code = await issueCode({ ...request, userId: request.userId });
  return { kind: "allowed", redirectUrl: buildCodeRedirect(request.redirectUri, code, request.state, env.issuer) };
}
