// SQL for the people who can log in here: the oauth2.auth_user table (see db/002-auth-user.sql).
import { pool } from "./repo.client.js";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // bcrypt. Only the password check may use it, and it is never sent anywhere.
  disabled: boolean;
}

// `email` must already be lower case (that is how the table stores it).
export async function findByEmail(email: string): Promise<AuthUser | null> {
  const result = await pool.query<AuthUser>(
    `SELECT id, email, name, password_hash AS "passwordHash", disabled
       FROM oauth2.auth_user
      WHERE email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findById(id: string): Promise<AuthUser | null> {
  const result = await pool.query<AuthUser>(
    `SELECT id, email, name, password_hash AS "passwordHash", disabled
       FROM oauth2.auth_user
      WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}
