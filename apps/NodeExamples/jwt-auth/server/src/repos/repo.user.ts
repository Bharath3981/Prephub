// SQL for the PrepHub "User" table (joined with "Role"). Read-only: this example never changes a user.
//
// The tables were created by Prisma, so their names and camelCase columns are quoted: "User", "passwordHash", "roleId".
// Prisma stores dates as `timestamp without time zone` holding UTC, so "is it in the future" is decided in SQL against
// (now() AT TIME ZONE 'UTC'), never by comparing JavaScript dates (the driver would read them as local time).
import { pool } from "./repo.client.js";

// What login needs about a user. The password hash stays inside the server.
export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  status: string; // ACTIVE or DISABLED
  locked: boolean; // PrepHub locks an account for a while after too many wrong passwords
  role: string; // ADMIN, EDITOR or VIEWER
}

// A user as shown in the list: no password hash.
export interface UserListRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

// Finds one user by email, or returns null when there is none.
export async function findByEmail(email: string): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(
    `SELECT u.id, u.email, u.name, u."passwordHash", u.status,
            (u."lockedUntil" IS NOT NULL AND u."lockedUntil" > (now() AT TIME ZONE 'UTC')) AS locked,
            r.name AS role
       FROM "User" u
       JOIN "Role" r ON r.id = u."roleId"
      WHERE u.email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

// Lists every user, oldest first.
export async function list(): Promise<UserListRow[]> {
  const result = await pool.query<UserListRow>(
    `SELECT u.id, u.name, u.email, r.name AS role, u.status
       FROM "User" u
       JOIN "Role" r ON r.id = u."roleId"
      ORDER BY u."createdAt"`,
  );
  return result.rows;
}

// ---- creating a user ----

const utcNow = `(now() AT TIME ZONE 'UTC')`; // the date columns are `timestamp without time zone` holding UTC

// The user that was just created (no password hash).
export interface CreatedUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

// Inserts a user with the given role, and returns it. Returns null when the email is already registered.
//
// ON CONFLICT (email) DO NOTHING lets the database decide, in ONE statement: the "User".email column is unique, so if
// another row has this email, nothing is inserted and no row comes back. (Checking first with a SELECT and then inserting
// would be a race: two requests could both see "free" and both insert.)
//
// "User".id and "User"."updatedAt" have no database default (Prisma fills them in its own code), so we fill them here.
// The status, the failed-login counter and "createdAt" have defaults. The role is looked up by name; if that role does not
// exist, "roleId" would be NULL and the database refuses the row with an error (which is right: it is a setup problem).
export async function create(email: string, name: string, passwordHash: string, roleName: string): Promise<CreatedUser | null> {
  const result = await pool.query<{ id: string }>(
    `INSERT INTO "User" (id, email, name, "passwordHash", "roleId", "createdAt", "updatedAt")
     VALUES (gen_random_uuid()::text, $1, $2, $3, (SELECT id FROM "Role" WHERE name = $4), ${utcNow}, ${utcNow})
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [email, name, passwordHash, roleName],
  );
  const row = result.rows[0];
  return row ? { id: row.id, email, name, role: roleName } : null;
}
