// The authorization codes: the one-time tickets that /consent hands to the app, and that the app trades for tokens at /token.
// SQL for the oauth2.authorization_code table (see db/004-authorization-code.sql).
//
// A code is not a login. It is a random ticket, and THIS table remembers what it stands for (the grant). The app can only
// use it once, within 60 seconds, as the app it was made for. Only a hash of each code is stored, like a password:
// whoever could read the table still could not use the codes in it.
//
// Every function can take a `now`, so a test can look at what happens later. Real callers leave it out.
import { randomBytes } from "node:crypto";
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

// What a code stands for.
export interface CodeGrant {
  clientId: string; // only this app may redeem it
  redirectUri: string; // /token must be called with the same address
  userId: string; // who logged in and allowed it
  scope: string; // what was allowed
  codeChallenge: string; // PKCE: /token checks the app's code_verifier against this
  nonce: string | null; // goes into the ID token
}

export type ConsumeResult =
  // `codeHash` identifies this code (and the family of tokens issued from it)
  | { kind: "ok"; grant: CodeGrant; codeHash: string }
  | { kind: "unknown" } // never issued, or forgotten
  | { kind: "expired" }
  // Somebody presents a code that was already used. The standard says: refuse it AND cancel what was issued with it,
  // because either the app or a thief has a copy. So the grant is returned, to find those tokens.
  | { kind: "reused"; grant: CodeGrant; codeHash: string };

const TTL_MS = 60 * 1000; // a real app trades its code within a second or two

const GRANT_COLUMNS = `client_id AS "clientId", redirect_uri AS "redirectUri", user_id AS "userId", scope,
                       code_challenge AS "codeChallenge", nonce`;

export async function create(grant: CodeGrant, now = new Date()): Promise<string> {
  // forget the old codes (a used code is kept until it expires, so a reuse can be noticed)
  await pool.query("DELETE FROM oauth2.authorization_code WHERE expires_at <= $1", [now]);

  const code = randomBytes(32).toString("base64url"); // random and unguessable
  await pool.query(
    `INSERT INTO oauth2.authorization_code
       (code_hash, client_id, redirect_uri, user_id, scope, code_challenge, nonce, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [sha256Hex(code), grant.clientId, grant.redirectUri, grant.userId, grant.scope, grant.codeChallenge, grant.nonce, new Date(now.getTime() + TTL_MS)],
  );
  return code;
}

// Uses the code up. The first call with a valid code gives "ok"; any later call gives "reused".
export async function consume(code: string, now = new Date()): Promise<ConsumeResult> {
  const hash = sha256Hex(code);

  // ONE statement checks "not used and not expired" AND marks it used. When two requests bring the same code at the same
  // moment, the database lets exactly one of them change the row, so two requests can never both get "ok".
  const claimed = await pool.query<CodeGrant>(
    `UPDATE oauth2.authorization_code
        SET used_at = $2
      WHERE code_hash = $1 AND used_at IS NULL AND expires_at > $2
      RETURNING ${GRANT_COLUMNS}`,
    [hash, now],
  );
  const grant = claimed.rows[0];
  if (grant) return { kind: "ok", grant, codeHash: hash };

  // It did not work. Why? Look at the row.
  const existing = await pool.query<CodeGrant & { usedAt: Date | null; expiresAt: Date }>(
    `SELECT ${GRANT_COLUMNS}, used_at AS "usedAt", expires_at AS "expiresAt"
       FROM oauth2.authorization_code
      WHERE code_hash = $1`,
    [hash],
  );
  const row = existing.rows[0];
  if (!row) return { kind: "unknown" };
  if (row.expiresAt <= now) {
    await pool.query("DELETE FROM oauth2.authorization_code WHERE code_hash = $1", [hash]);
    return { kind: "expired" };
  }
  const { usedAt: _usedAt, expiresAt: _expiresAt, ...reusedGrant } = row;
  return { kind: "reused", grant: reusedGrant, codeHash: hash };
}
