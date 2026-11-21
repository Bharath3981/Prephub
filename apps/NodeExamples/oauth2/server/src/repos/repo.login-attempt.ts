// SQL for the oauth2_app.login_attempt table (see db/001-login-attempt.sql): the logins that were started and are waiting
// for the authorization server to send the user back. Only the hash of the id (the cookie's value) is stored.
//
// Every function can take a `now`, so a test can look at what happens later. Real callers leave it out.
import type { ProviderId } from "../config/env.js";
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

export interface LoginAttempt {
  provider: ProviderId; // the authorization server this login was started with: the callback must come from the same one
  state: string;
  nonce: string;
  codeVerifier: string;
  returnTo: string;
}

const TTL_MS = 10 * 60 * 1000; // the user has ten minutes to log in at the authorization server

export async function create(id: string, attempt: LoginAttempt, now = new Date()): Promise<void> {
  // Anybody can open /api/auth/login, so forget the old attempts each time (a cheap delete on an indexed column).
  await pool.query("DELETE FROM oauth2_app.login_attempt WHERE expires_at <= $1", [now]);

  await pool.query(
    `INSERT INTO oauth2_app.login_attempt (id_hash, provider, state, nonce, code_verifier, return_to, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [sha256Hex(id), attempt.provider, attempt.state, attempt.nonce, attempt.codeVerifier, attempt.returnTo, new Date(now.getTime() + TTL_MS)],
  );
}

// Gets the attempt AND deletes it, in ONE statement: an attempt can be finished only once. When two requests bring the same
// id at the same moment, the database lets exactly one of them have the row. null: unknown or too old.
export async function take(id: string, now = new Date()): Promise<LoginAttempt | null> {
  const result = await pool.query<LoginAttempt>(
    `DELETE FROM oauth2_app.login_attempt
      WHERE id_hash = $1 AND expires_at > $2
      RETURNING provider, state, nonce, code_verifier AS "codeVerifier", return_to AS "returnTo"`,
    [sha256Hex(id), now],
  );
  return result.rows[0] ?? null;
}
