// Where the users come from: the PrepHub "User" table (the roles are in the "Role" table).
// A repo is the only place that knows the storage. This example only READS users, and never selects the password hash.
//
// PrepHub's tables were made by Prisma, so the names are quoted and camelCase ("User", "roleId").
import { pool } from "./repo.client.js";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string; // ADMIN, EDITOR or VIEWER (the name from the "Role" table)
  status: string; // ACTIVE or DISABLED
}

const SELECT_USERS = `
  SELECT u.id, u.name, u.email, r.name AS role, u.status::text AS status
    FROM "User" u
    JOIN "Role" r ON r.id = u."roleId"`;

// All users, oldest account first.
export async function list(): Promise<UserRecord[]> {
  const result = await pool.query<UserRecord>(`${SELECT_USERS} ORDER BY u."createdAt", u.id`);
  return result.rows;
}

export async function findById(id: string): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(`${SELECT_USERS} WHERE u.id = $1`, [id]);
  return result.rows[0] ?? null;
}

// The oldest account. Used only while there is no login (see service.account.ts).
export async function findOldest(): Promise<UserRecord | null> {
  const result = await pool.query<UserRecord>(`${SELECT_USERS} ORDER BY u."createdAt", u.id LIMIT 1`);
  return result.rows[0] ?? null;
}
