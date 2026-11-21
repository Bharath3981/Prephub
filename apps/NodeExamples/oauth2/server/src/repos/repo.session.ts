// SQL for the oauth2_app.session table (see db/003-session.sql): the logins that are finished. Only a hash of the cookie's
// id is stored. Every function can take a `now`, so a test can look at what happens later.
import { randomBytes } from "node:crypto";
import { decrypt, encrypt } from "../utils/util.crypto.js";
import { sha256Hex } from "../utils/util.hash.js";
import { pool } from "./repo.client.js";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // eight hours, counted from the login (not renewed by use)
const SESSION_IDLE_MS = 30 * 60 * 1000; // thirty minutes without a request ends the session; every request starts the count again
const TOUCH_EVERY_MS = 60 * 1000; // last_used_at is written at most once a minute, not on every request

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
  accessExpiresAt: Date | null; // when the access token ends (null: this session keeps no tokens, so it never refreshes)
  user: {
    id: string;
    name: string;
    email: string | null;
    picture: string | null; // an https address of the person's picture, or null
    role: "ADMIN" | "EDITOR" | "VIEWER";
    createdAt: Date;
    lastLoginAt: Date;
  };
}

// Finds the session of the id in a cookie, together with its person: or null if there is no such session, it was ended by a
// logout, it is past its 8-hour limit, or it has been idle for more than 30 minutes. ONE query, so the person always comes with a session that is valid right now.
export async function findActive(id: string, now = new Date()): Promise<ActiveSession | null> {
  const result = await pool.query<{ idHash: string; accessExpiresAt: Date | null } & ActiveSession["user"]>(
    `SELECT s.id_hash AS "idHash", s.access_expires_at AS "accessExpiresAt", u.id, u.name, u.email, u.picture, u.role, u.created_at AS "createdAt", u.last_login_at AS "lastLoginAt"
       FROM oauth2_app.session s
       JOIN oauth2_app.app_user u ON u.id = s.user_id
      WHERE s.id_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > $2 AND s.last_used_at > $3`,
    [sha256Hex(id), now, new Date(now.getTime() - SESSION_IDLE_MS)],
  );
  const row = result.rows[0];
  if (!row) return null;
  const { idHash, accessExpiresAt, ...user } = row;
  return { idHash, accessExpiresAt, user };
}

// Remembers that the session was used just now: this is what keeps it from going idle. A session that is busy would write
// on every request, so a use within the last minute is not written again (the idle limit is half an hour, a minute does not matter).
export async function touch(idHash: string, now = new Date()): Promise<void> {
  await pool.query("UPDATE oauth2_app.session SET last_used_at = $2 WHERE id_hash = $1 AND last_used_at < $3", [
    idHash,
    now,
    new Date(now.getTime() - TOUCH_EVERY_MS),
  ]);
}

// Ends the session (logout). The row stays, with revoked_at set, as a record. Ending it twice is harmless.
export async function revoke(id: string, now = new Date()): Promise<void> {
  await pool.query("UPDATE oauth2_app.session SET revoked_at = $2 WHERE id_hash = $1 AND revoked_at IS NULL", [sha256Hex(id), now]);
}

// The session as it is RIGHT NOW, read while the row is locked (see withLock).
export interface LockedSession {
  endedAt: boolean; // revoked, or past its limit: nothing to refresh
  refreshToken: string | null; // decrypted; null if the session keeps none
  unreadable: boolean; // a token is stored but cannot be decrypted (changed key, or the value was tampered with)
  accessExpiresAt: Date | null;
}

// What `work` may do to the locked session.
export interface LockedActions {
  // Stores new token values. A value left out stays as it is.
  save(values: { refreshToken?: string; accessExpiresAt: Date }): Promise<void>;
  // Ends the session, like a logout.
  end(): Promise<void>;
}

// Runs `work` while NO OTHER request can change this session: the row is locked (SELECT ... FOR UPDATE) until `work` is done.
// A request that arrives meanwhile for the same session WAITS here, and when it gets its turn it reads the new values.
// This is what makes a refresh safe: a refresh token can be used ONCE, so two requests must never use the same one.
// (`work` includes a call to the authorization server, at most a few seconds: the connection is held for that time.)
export async function withLock<T>(idHash: string, work: (session: LockedSession | null, actions: LockedActions) => Promise<T>, now = new Date()): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ refreshTokenEnc: string | null; accessExpiresAt: Date | null; revokedAt: Date | null; expiresAt: Date }>(
      `SELECT refresh_token_enc AS "refreshTokenEnc", access_expires_at AS "accessExpiresAt", revoked_at AS "revokedAt", expires_at AS "expiresAt"
         FROM oauth2_app.session WHERE id_hash = $1 FOR UPDATE`,
      [idHash],
    );
    const row = result.rows[0];

    let locked: LockedSession | null = null;
    if (row) {
      let refreshToken: string | null = null;
      let unreadable = false;
      if (row.refreshTokenEnc) {
        try {
          refreshToken = decrypt(row.refreshTokenEnc);
        } catch {
          unreadable = true;
        }
      }
      locked = { endedAt: row.revokedAt !== null || row.expiresAt <= now, refreshToken, unreadable, accessExpiresAt: row.accessExpiresAt };
    }

    const actions: LockedActions = {
      async save(values) {
        await client.query(
          "UPDATE oauth2_app.session SET refresh_token_enc = COALESCE($2, refresh_token_enc), access_expires_at = $3 WHERE id_hash = $1",
          [idHash, values.refreshToken === undefined ? null : encrypt(values.refreshToken), values.accessExpiresAt],
        );
      },
      async end() {
        await client.query("UPDATE oauth2_app.session SET revoked_at = $2 WHERE id_hash = $1 AND revoked_at IS NULL", [idHash, now]);
      },
    };

    const value = await work(locked, actions);
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
