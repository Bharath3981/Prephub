// SQL for the oauth2_app.session table (see db/003-session.sql): the logins that are finished. Only a hash of the cookie's
// id is stored. Every function can take a `now`, so a test can look at what happens later.
import { randomBytes } from "node:crypto";
import { encrypt } from "../utils/util.crypto.js";
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // eight hours, counted from the login (not renewed by use)

// What the authorization server issued at login, as much as the session keeps of it.
export interface SessionTokens {
  refreshToken: string; // stored ENCRYPTED: we must send it back later, so (unlike on the authorization server) a hash would not do
  accessExpiresAt: Date; // when the access token ends: the access token itself is not kept
}

// Starts a session for this person and returns its id: the value for the cookie. Random and unguessable.
export async function create(userId: string, tokens?: SessionTokens, now = new Date()): Promise<string> {
  // forget the finished ones
  await pool.query("DELETE FROM oauth2_app.session WHERE expires_at <= $1", [now]);

  const id = randomBytes(32).toString("base64url");
  await pool.query(
    `INSERT INTO oauth2_app.session (id_hash, user_id, created_at, last_used_at, expires_at, refresh_token_enc, access_expires_at)
     VALUES ($1, $2, $3, $3, $4, $5, $6)`,
    [sha256Hex(id), userId, now, new Date(now.getTime() + SESSION_TTL_MS), tokens ? encrypt(tokens.refreshToken) : null, tokens?.accessExpiresAt ?? null],
  );
  return id;
}

export interface ActiveSession {
  idHash: string; // how this session is identified in the table
  user: {
    id: string;
    name: string;
    email: string | null;
    role: "ADMIN" | "EDITOR" | "VIEWER";
    createdAt: Date;
    lastLoginAt: Date;
  };
}

// Finds the session of the id in a cookie, together with its person: or null if there is no such session, it was ended by a
// logout, or it is past its limit. ONE query, so the person always comes with a session that is valid right now.
export async function findActive(id: string, now = new Date()): Promise<ActiveSession | null> {
  const result = await pool.query<{ idHash: string } & ActiveSession["user"]>(
    `SELECT s.id_hash AS "idHash", u.id, u.name, u.email, u.role, u.created_at AS "createdAt", u.last_login_at AS "lastLoginAt"
       FROM oauth2_app.session s
       JOIN oauth2_app.app_user u ON u.id = s.user_id
      WHERE s.id_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > $2`,
    [sha256Hex(id), now],
  );
  const row = result.rows[0];
  if (!row) return null;
  const { idHash, ...user } = row;
  return { idHash, user };
}

// Remembers that the session was used just now.
export async function touch(idHash: string, now = new Date()): Promise<void> {
  await pool.query("UPDATE oauth2_app.session SET last_used_at = $2 WHERE id_hash = $1", [idHash, now]);
}

// Ends the session (logout). The row stays, with revoked_at set, as a record. Ending it twice is harmless.
export async function revoke(id: string, now = new Date()): Promise<void> {
  await pool.query("UPDATE oauth2_app.session SET revoked_at = $2 WHERE id_hash = $1 AND revoked_at IS NULL", [sha256Hex(id), now]);
}
