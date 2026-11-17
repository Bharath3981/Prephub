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

// Creates a person. `email` must already be lower case (the table refuses anything else). ONE statement: when two sign-ups
// use the same email at the same moment, the database lets exactly one of them in. Returns null when the email is taken.
export async function create(person: { email: string; name: string; passwordHash: string }): Promise<AuthUser | null> {
  const result = await pool.query<AuthUser>(
    `INSERT INTO oauth2.auth_user (email, name, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, name, password_hash AS "passwordHash", disabled`,
    [person.email, person.name, person.passwordHash],
  );
  return result.rows[0] ?? null;
}
