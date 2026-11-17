// Creating an account at the authorization server. A service knows nothing about HTTP: it takes plain values and returns what
// should happen.
//
// Registration is part of a LOGIN: the person pressed "Create an account" on the sign-in page of an app. So it works on a
// pending authorization request (the request id), and afterwards the person goes back to signing in.
import * as authorizationRequestRepo from "../repos/repo.authorization-request.js";
import * as userRepo from "../repos/repo.user.js";
import { findClient } from "./service.oauth-client.js";
import { hashPassword } from "./service.password.js";

export interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
}

export interface RegistrationInput {
  requestId: string | null;
  name: string | null;
  email: string | null;
  password: string | null;
  confirm: string | null;
}

export type RegisterResult =
  // the request is unknown, too old, already signed in, or its app is gone: start again from the app
  | { kind: "expired" }
  // something is wrong with what was typed. `status` is 409 when the email is taken, otherwise 400.
  | { kind: "invalid"; status: 400 | 409; clientName: string; errors: FieldErrors; values: { name: string; email: string } }
  // the account exists: back to the sign-in page, with the email filled in
  | { kind: "ok"; clientName: string; email: string };

const MAX_PASSWORD_BYTES = 72; // bcrypt silently ignores everything after 72 bytes, so we refuse a longer password instead of cutting it
const MIN_PASSWORD_LENGTH = 8;

// "something@something.something": enough to catch typos. Whether the address really exists we cannot know (no mail is sent).
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

// The pending request this registration belongs to, and the name of the app that asked. null when it cannot be used.
// A request that somebody already signed in for is not used again here.
export async function findOpenRequest(requestId: string | null): Promise<{ clientName: string } | null> {
  const request = requestId ? await authorizationRequestRepo.find(requestId) : null;
  if (!request || request.userId !== null) return null;
  const client = await findClient(request.clientId);
  return client ? { clientName: client.name } : null;
}

export async function register(input: RegistrationInput): Promise<RegisterResult> {
  const open = await findOpenRequest(input.requestId);
  if (!open) return { kind: "expired" };

  const name = (input.name ?? "").trim();
  const email = (input.email ?? "").trim().toLowerCase(); // the table stores emails in lower case
  const password = input.password ?? "";
  const errors: FieldErrors = {};

  if (name.length === 0) errors.name = "Name is required.";
  else if (name.length > 100) errors.name = "Name is too long (100 characters at most).";
  else if (CONTROL_CHARACTERS.test(name)) errors.name = "Name has characters that are not allowed.";

  if (email.length === 0) errors.email = "Email is required.";
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "Email is not valid.";

  if (password.length === 0) errors.password = "Password is required.";
  else if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  else if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) errors.password = `Password is too long (${MAX_PASSWORD_BYTES} bytes at most).`;
  else if (password.toLowerCase() === email || password.toLowerCase() === name.toLowerCase()) errors.password = "Password must not be your email or your name.";

  // Only the server sees both copies of the password, so only the server can compare them.
  if (!errors.password && input.confirm !== password) errors.confirm = "The two passwords do not match.";

  const values = { name, email };
  if (Object.keys(errors).length > 0) return { kind: "invalid", status: 400, clientName: open.clientName, errors, values };

  // never store the password: store its bcrypt hash
  const created = await userRepo.create({ email, name, passwordHash: await hashPassword(password) });
  if (!created) {
    // The email is taken. Saying so is the usual trade-off of a sign-up form: the person needs to know. (It lets a caller
    // find out which emails have an account; a server that sends mail would answer the same to everybody instead.)
    return { kind: "invalid", status: 409, clientName: open.clientName, errors: { email: "An account with this email already exists." }, values };
  }
  return { kind: "ok", clientName: open.clientName, email: created.email };
}
