// The login step of the flow: the user typed an email and a password on the page that /authorize showed.
// A service knows nothing about HTTP: it takes plain values and returns what should happen.
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
import * as userRepo from "../repos/repo.user.js";
import { autoApprove } from "./service.consent.js";
import { findClient } from "./service.oauth-client.js";
import { verifyPassword } from "./service.password.js";

export type SignInResult =
  // the request is unknown, too old, or its app is gone: the user has to start again from the app
  | { kind: "expired" }
  // the credentials are wrong. One answer for every reason (see below).
  | { kind: "invalid-credentials"; requestId: string; clientName: string }
  // the password is right AND the person has already allowed everything this app asks for: no screen, back to the app
  | { kind: "approved"; redirectUrl: string }
  // the password is right: ask the user what the app may do. `requestId` is a NEW id (see repo.signIn).
  | { kind: "ok"; requestId: string; clientName: string; user: { name: string; email: string }; scope: string };

export async function signIn(input: { requestId: string | null; email: string | null; password: string | null }): Promise<SignInResult> {
  // 1. which request is this?
  const request = input.requestId ? await authorizationRequestRepo.find(input.requestId) : null;
  const client = request ? await findClient(request.clientId) : null;
  if (!input.requestId || !request || !client) return { kind: "expired" };

  // 2. is the password right? PrepHub stores emails in lower case, and so do we.
  const user = input.email ? await userRepo.findByEmail(input.email.trim().toLowerCase()) : null;
  const passwordOk = await verifyPassword(input.password ?? "", user?.passwordHash ?? null);

  // 3. ONE answer for every failure: no such person, wrong password, a switched-off person. If they differed, a caller could
  //    find out which emails have an account.
  if (!user || !passwordOk || user.disabled) {
    return { kind: "invalid-credentials", requestId: input.requestId, clientName: client.name };
  }

  // 4. attach the person to the request, under a new id
  const newId = await authorizationRequestRepo.signIn(input.requestId, user.id);
  if (!newId) return { kind: "expired" };

  // 5. already allowed before? Then do not ask again.
  const approved = await autoApprove(newId);
  if (approved) return { kind: "approved", redirectUrl: approved.redirectUrl };

  return { kind: "ok", requestId: newId, clientName: client.name, user: { name: user.name, email: user.email }, scope: request.scope };
}
