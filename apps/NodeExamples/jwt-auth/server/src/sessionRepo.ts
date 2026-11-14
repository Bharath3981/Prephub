// SQL for the PrepHub "Session" table: one row per login.
//   createSession   login   -> INSERT a row
//   findActiveSession       -> a row that is not revoked, not expired, and whose user is still ACTIVE
//   touchSession            -> remember when the session was last used
//   revokeSession   logout  -> set revokedAt (the row stays, as a record)
import { pool } from "./db.js";

const SESSION_DAYS = 7; // the session ends this long after login, however often it is used
const utcNow = `(now() AT TIME ZONE 'UTC')`; // the columns are `timestamp without time zone` holding UTC

export interface NewSession {
  id: string;
  expiresAt: Date;
}

export const createSession = async (userId: string, userAgent: string | null, ipAddress: string | null): Promise<NewSession> => {
  // "Session".id is plain text with no database default (Prisma made the ids in its own code), so we make one here.
  const { rows } = await pool.query<NewSession>(
    `INSERT INTO "Session" (id, "userId", "userAgent", "ipAddress", "createdAt", "lastUsedAt", "expiresAt")
     VALUES (gen_random_uuid()::text, $1, $2, $3, ${utcNow}, ${utcNow}, ${utcNow} + make_interval(days => $4))
     RETURNING id, "expiresAt" AT TIME ZONE 'UTC' AS "expiresAt"`,
    [userId, userAgent, ipAddress, SESSION_DAYS],
  );
  const session = rows[0];
  if (!session) throw new Error("Session was not created");
  return session;
};

export interface ActiveSession {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: string;
}

export const findActiveSession = async (sessionId: string): Promise<ActiveSession | null> => {
  const { rows } = await pool.query<ActiveSession>(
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
  return rows[0] ?? null;
};

export const touchSession = async (sessionId: string): Promise<void> => {
  await pool.query(`UPDATE "Session" SET "lastUsedAt" = ${utcNow} WHERE id = $1`, [sessionId]);
};

export const revokeSession = async (sessionId: string): Promise<void> => {
  await pool.query(`UPDATE "Session" SET "revokedAt" = ${utcNow} WHERE id = $1 AND "revokedAt" IS NULL`, [sessionId]);
};
