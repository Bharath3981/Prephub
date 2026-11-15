// SQL for the PrepHub "RefreshToken" table: the refresh tokens of a session. Only the HASH of a token is stored.
//   create   login -> INSERT a row (later: every refresh inserts the next one)
import { pool } from "./repo.client.js";

const utcNow = `(now() AT TIME ZONE 'UTC')`; // the columns are `timestamp without time zone` holding UTC

export interface NewRefreshToken {
  expiresAt: Date;
}

// Stores the hash of a new refresh token. It stops being usable after `idleDays` days.
export async function create(sessionId: string, tokenHash: string, idleDays: number): Promise<NewRefreshToken> {
  // "RefreshToken".id is plain text with no database default, so we make one here.
  const result = await pool.query<NewRefreshToken>(
    `INSERT INTO "RefreshToken" (id, "sessionId", "tokenHash", "createdAt", "expiresAt")
     VALUES (gen_random_uuid()::text, $1, $2, ${utcNow}, ${utcNow} + make_interval(days => $3))
     RETURNING "expiresAt" AT TIME ZONE 'UTC' AS "expiresAt"`,
    [sessionId, tokenHash, idleDays],
  );
  const row = result.rows[0];
  if (!row) throw new Error("Refresh token was not created");
  return row;
}
