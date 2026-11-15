// SQL for the PrepHub "RefreshToken" table: the refresh tokens of a session. Only the HASH of a token is stored.
//   create      login / refresh -> INSERT a row
//   findByHash  refresh         -> the row of the token that arrived in the cookie
//   markUsed    refresh         -> a token can be used ONCE (rotation): set usedAt
import { pool } from "./repo.client.js";

const utcNow = `(now() AT TIME ZONE 'UTC')`; // the columns are `timestamp without time zone` holding UTC

export interface NewRefreshToken {
  expiresAt: Date;
}

export interface StoredRefreshToken {
  id: string;
  sessionId: string;
  expired: boolean; // past its own expiry (the idle limit)
  used: boolean; // already used once
}

// Stores the hash of a new refresh token. It stops working after `idleDays` idle days, and never outlives its session.
export async function create(sessionId: string, tokenHash: string, idleDays: number): Promise<NewRefreshToken> {
  // "RefreshToken".id is plain text with no database default, so we make one here.
  const result = await pool.query<NewRefreshToken>(
    `INSERT INTO "RefreshToken" (id, "sessionId", "tokenHash", "createdAt", "expiresAt")
     VALUES (
       gen_random_uuid()::text, $1, $2, ${utcNow},
       LEAST(${utcNow} + make_interval(days => $3), (SELECT "expiresAt" FROM "Session" WHERE id = $1))
     )
     RETURNING "expiresAt" AT TIME ZONE 'UTC' AS "expiresAt"`,
    [sessionId, tokenHash, idleDays],
  );
  const row = result.rows[0];
  if (!row) throw new Error("Refresh token was not created");
  return row;
}

// Finds the row of a token by its hash, or null if we never issued it.
export async function findByHash(tokenHash: string): Promise<StoredRefreshToken | null> {
  const result = await pool.query<StoredRefreshToken>(
    `SELECT id, "sessionId", "expiresAt" <= ${utcNow} AS expired, "usedAt" IS NOT NULL AS used
       FROM "RefreshToken"
      WHERE "tokenHash" = $1`,
    [tokenHash],
  );
  return result.rows[0] ?? null;
}

// Marks the token as used. The WHERE clause makes this atomic: when two requests bring the same token at the same moment,
// the database lets exactly one of them change the row. true = we were the one; false = somebody used it before us.
export async function markUsed(id: string): Promise<boolean> {
  const result = await pool.query(`UPDATE "RefreshToken" SET "usedAt" = ${utcNow} WHERE id = $1 AND "usedAt" IS NULL`, [id]);
  return result.rowCount === 1;
}
