// SQL for the oauth2_app.app_user table (see db/002-app-user.sql): the people this app knows.
import { pool } from "./repo.client.js";

export interface AppUser {
  id: string;
  name: string;
  email: string | null;
  role: "ADMIN" | "EDITOR" | "VIEWER";
}

export interface LoginIdentity {
  issuer: string;
  sub: string;
  name: string;
  email: string | null;
}

// Called at every successful login. A new person is created (as VIEWER); a known person gets their name and email
// refreshed and their login time updated, and keeps their role. ONE statement, so two logins at the same moment cannot
// create the person twice.
export async function upsertFromLogin(identity: LoginIdentity): Promise<AppUser> {
  const result = await pool.query<AppUser>(
    `INSERT INTO oauth2_app.app_user (issuer, sub, name, email)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (issuer, sub) DO UPDATE
        SET name = EXCLUDED.name, email = EXCLUDED.email, last_login_at = now()
     RETURNING id, name, email, role`,
    [identity.issuer, identity.sub, identity.name, identity.email],
  );
  const user = result.rows[0];
  if (!user) throw new Error("User was not saved");
  return user;
}
