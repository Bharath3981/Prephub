// SQL for the PrepHub "User" table (joined with "Role"). Read-only: this example never changes a user.
//
// The tables were created by Prisma, so their names and camelCase columns are quoted: "User", "passwordHash", "roleId".
// Prisma stores dates as `timestamp without time zone` holding UTC, so "is it in the future" is decided in SQL against
// (now() AT TIME ZONE 'UTC'), never by comparing JavaScript dates (the driver would read them as local time).
import type { Db } from "./repo.client.js";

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

export const createUserRepo = (db: Db) => ({
  findByEmail: async (email: string): Promise<UserRecord | null> => {
    const { rows } = await db.query<UserRecord>(
      `SELECT u.id, u.email, u.name, u."passwordHash", u.status,
              (u."lockedUntil" IS NOT NULL AND u."lockedUntil" > (now() AT TIME ZONE 'UTC')) AS locked,
              r.name AS role
         FROM "User" u
         JOIN "Role" r ON r.id = u."roleId"
        WHERE u.email = $1`,
      [email],
    );
    return rows[0] ?? null;
  },

  list: async (): Promise<UserListRow[]> => {
    const { rows } = await db.query<UserListRow>(
      `SELECT u.id, u.name, u.email, r.name AS role, u.status
         FROM "User" u
         JOIN "Role" r ON r.id = u."roleId"
        ORDER BY u."createdAt"`,
    );
    return rows;
  },
});

export type UserRepo = ReturnType<typeof createUserRepo>;
