// SQL for the PrepHub "Session" table: one row per login.
//   create        login   -> INSERT a row
//   findActive            -> a row that is not revoked, not expired, and whose user is still ACTIVE
//   touch                 -> remember when the session was last used
//   revoke        logout  -> set revokedAt (the row stays, as a record)
import { pool } from "./repo.client.js";

const utcNow = `(now() AT TIME ZONE 'UTC')`; // the columns are `timestamp without time zone` holding UTC

export interface NewSession {
  id: string;
  expiresAt: Date;
}

export interface ActiveSession {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: string;
}

// Inserts a session row for this user and returns its id and expiry. The session ends `absoluteDays` days after login,
// however often it is used.
export async function create(userId: string, userAgent: string | null, ipAddress: string | null, absoluteDays: number): Promise<NewSession> {
  // "Session".id is plain text with no database default (Prisma made the ids in its own code), so we make one here.
  const result = await pool.query<NewSession>(
    `INSERT INTO "Session" (id, "userId", "userAgent", "ipAddress", "createdAt", "lastUsedAt", "expiresAt")
     VALUES (gen_random_uuid()::text, $1, $2, $3, ${utcNow}, ${utcNow}, ${utcNow} + make_interval(days => $4))
     RETURNING id, "expiresAt" AT TIME ZONE 'UTC' AS "expiresAt"`,
    [userId, userAgent, ipAddress, absoluteDays],
  );
  const session = result.rows[0];
  if (!session) throw new Error("Session was not created");
  return session;
}

// Finds a session that can still be used, or returns null.
export async function findActive(sessionId: string): Promise<ActiveSession | null> {
  const result = await pool.query<ActiveSession>(
    `SELECT s.id AS "sessionId", u.id AS "userId", u.email, u.name, r.name AS role
       FROM "Session" s
       JOIN "User" u ON u.id = s."userId"
       JOIN "Role" r ON r.id = u."roleId"
      WHERE s.id = $1
        AND s."revokedAt" IS NULL
        AND s."expiresAt" > ${utcNow}
        AND u.status = 'ACTIVE'`,
    [sessionId],
  );
  return result.rows[0] ?? null;
}

// Remembers that the session was used just now.
export async function touch(sessionId: string): Promise<void> {
  await pool.query(`UPDATE "Session" SET "lastUsedAt" = ${utcNow} WHERE id = $1`, [sessionId]);
}

// Ends the session (logout). The row stays, with revokedAt set.
export async function revoke(sessionId: string): Promise<void> {
  await pool.query(`UPDATE "Session" SET "revokedAt" = ${utcNow} WHERE id = $1 AND "revokedAt" IS NULL`, [sessionId]);
}
