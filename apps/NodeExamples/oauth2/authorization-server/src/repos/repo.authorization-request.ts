// The authorization requests that passed the checks and are waiting for the user to log in and decide.
// SQL for the oauth2.authorization_request table (see db/003-authorization-request.sql).
//
// After /authorize has validated a request, the browser only carries a random request id. When the forms come back we
// read client, redirect address, scope, state and PKCE challenge from HERE, never from the form: a form can be edited,
// our own copy cannot. Only the hash of the id is stored.
//
// Every function can take a `now`, so a test can look at what happens later. Real callers leave it out.
import { randomBytes } from "node:crypto";
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

export interface AuthorizationRequest {
  clientId: string;
  redirectUri: string;
  scope: string;
  state: string;
  codeChallenge: string; // PKCE: the SHA-256 of a secret the app still holds (its code_verifier)
  nonce: string | null; // OpenID Connect: goes into the ID token so the app can tell it is a fresh answer
  forceConsent: boolean; // the app sent prompt=consent: show the consent screen even if the person already allowed everything
}

// What we find when we look a request up: the request, and who has logged in for it (null until the password is checked).
export interface PendingRequest extends AuthorizationRequest {
  userId: string | null;
}

const TTL_MS = 10 * 60 * 1000; // the user has ten minutes to log in

const COLUMNS = `client_id AS "clientId", redirect_uri AS "redirectUri", scope, state,
                 code_challenge AS "codeChallenge", nonce, force_consent AS "forceConsent", user_id AS "userId"`;

const newId = (): string => randomBytes(32).toString("base64url"); // random and unguessable

export async function create(request: AuthorizationRequest, now = new Date()): Promise<string> {
  // Anybody can open /authorize, so forget the old requests each time (a cheap delete on an indexed column).
  await pool.query("DELETE FROM oauth2.authorization_request WHERE expires_at <= $1", [now]);

  const id = newId();
  await pool.query(
    `INSERT INTO oauth2.authorization_request
       (id_hash, client_id, redirect_uri, scope, state, code_challenge, nonce, force_consent, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [sha256Hex(id), request.clientId, request.redirectUri, request.scope, request.state, request.codeChallenge, request.nonce, request.forceConsent, new Date(now.getTime() + TTL_MS)],
  );
  return id;
}

// null when the id is unknown or too old.
export async function find(id: string, now = new Date()): Promise<PendingRequest | null> {
  const result = await pool.query<PendingRequest>(
    `SELECT ${COLUMNS} FROM oauth2.authorization_request WHERE id_hash = $1 AND expires_at > $2`,
    [sha256Hex(id), now],
  );
  return result.rows[0] ?? null;
}

// The password was right: attach the user to the request and give it a NEW id. The old id was in a page that was sent
// before the login; anybody who saw it must not be able to carry on with the logged-in request (session fixation).
// ONE statement: it only changes a request that is still valid and that nobody has logged in for yet.
// Returns the new id, or null when the old id is unknown, too old, or already signed in.
export async function signIn(id: string, userId: string, now = new Date()): Promise<string | null> {
  const replacement = newId();
  const result = await pool.query(
    `UPDATE oauth2.authorization_request
        SET id_hash = $1, user_id = $2
      WHERE id_hash = $3 AND expires_at > $4 AND user_id IS NULL`,
    [sha256Hex(replacement), userId, sha256Hex(id), now],
  );
  return result.rowCount === 1 ? replacement : null;
}

// Takes a request that somebody has logged in for, and deletes it, in ONE statement. When two requests bring the same id
// at the same moment, the database lets exactly one of them have the row: the other gets null. That is what keeps one
// consent form from producing two codes.
export async function take(id: string, now = new Date()): Promise<PendingRequest | null> {
  const result = await pool.query<PendingRequest>(
    `DELETE FROM oauth2.authorization_request
      WHERE id_hash = $1 AND user_id IS NOT NULL AND expires_at > $2
      RETURNING ${COLUMNS}`,
    [sha256Hex(id), now],
  );
  return result.rows[0] ?? null;
}
