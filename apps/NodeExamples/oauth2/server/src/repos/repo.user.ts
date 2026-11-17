// Where the users of this app come from: the oauth2_app.app_user table (see db/002-app-user.sql). They are the people who have
// logged in at least once. A repo is the only place that knows the storage.
import { pool } from "./repo.client.js";

export interface UserRecord {
  id: string;
  name: string;
  email: string | null;
  role: "ADMIN" | "EDITOR" | "VIEWER";
  lastLoginAt: Date;
}

// All users, the most recent login first.
export async function list(): Promise<UserRecord[]> {
  const result = await pool.query<UserRecord>(
    `SELECT id, name, email, role, last_login_at AS "lastLoginAt"
       FROM oauth2_app.app_user
      ORDER BY last_login_at DESC, id`,
  );
  return result.rows;
}
