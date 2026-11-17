// The authorization requests that passed the checks and are waiting for the user to log in.
//
// After /authorize has validated a request, the browser only carries a random request id. When the login form comes back
// (S5) we read client, redirect address, scope, state and PKCE challenge from HERE, never from the form: a form can be
// edited, our own copy cannot.
//
// Kept in memory, so a restart of the server forgets them (the user just starts the login again).
import { randomBytes } from "node:crypto";

export interface AuthorizationRequest {
  clientId: string;
  redirectUri: string;
  scope: string;
  state: string;
  codeChallenge: string; // PKCE: the SHA-256 of a secret the app still holds (its code_verifier)
  nonce: string | null; // OpenID Connect: goes into the ID token so the app can tell it is a fresh answer
}

// What we find when we look a request up: the request, and who has logged in for it (null until the password is checked).
export interface PendingRequest extends AuthorizationRequest {
  userId: string | null;
}

interface StoredRequest extends PendingRequest {
  expiresAt: number; // milliseconds since 1970
}

const TTL_MS = 10 * 60 * 1000; // the user has ten minutes to log in
const MAX_WAITING = 10_000; // anybody can open /authorize, so the list must not grow without limit

const waiting = new Map<string, StoredRequest>();

export function create(request: AuthorizationRequest): string {
  const now = Date.now();
  for (const [id, stored] of waiting) {
    if (stored.expiresAt <= now) waiting.delete(id); // forget the old ones
  }
  if (waiting.size >= MAX_WAITING) {
    const oldest = waiting.keys().next().value; // a Map keeps insertion order: the first key is the oldest
    if (oldest !== undefined) waiting.delete(oldest);
  }

  const id = randomBytes(32).toString("base64url"); // random and unguessable
  waiting.set(id, { ...request, userId: null, expiresAt: now + TTL_MS });
  return id;
}

// null when the id is unknown or too old.
export function find(id: string): PendingRequest | null {
  const stored = waiting.get(id);
  if (!stored) return null;
  if (stored.expiresAt <= Date.now()) {
    waiting.delete(id);
    return null;
  }
  const { expiresAt: _expiresAt, ...request } = stored;
  return request;
}

// The password was right: attach the user to the request and give it a NEW id. The old id was in a page that was sent
// before the login; anybody who saw it must not be able to carry on with the logged-in request (session fixation).
// Returns the new id, or null when the old id is unknown or too old.
export function signIn(id: string, userId: string): string | null {
  const stored = waiting.get(id);
  if (!stored || stored.expiresAt <= Date.now()) {
    waiting.delete(id);
    return null;
  }
  waiting.delete(id);
  const newId = randomBytes(32).toString("base64url");
  waiting.set(newId, { ...stored, userId });
  return newId;
}

// A request is used once: after the login it must not work again.
export function remove(id: string): void {
  waiting.delete(id);
}
