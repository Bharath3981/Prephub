import "server-only"; // the build fails if a Client Component ever imports this file
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pool } from "./db";
import { SESSION_COOKIE, SESSION_DAYS } from "./session-cookie";

// Server-side sessions.
//  - Login makes a random token. The BROWSER gets the token in an httpOnly cookie (JavaScript on the page cannot read it).
//  - The DATABASE keeps only the SHA-256 hash of the token, with the user id and an expiry time. All the user information stays in the backend.
//  - Every request that needs the user looks the token up in the database. Deleting the row logs the browser out at once.

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  sessionExpiresAt: Date;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Creates a session for the user and sets the cookie. Only call it from a Server Action or a Route Handler (cookies can be set only there). */
export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url"); // 256 random bits: cannot be guessed
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await pool.query("DELETE FROM sessions WHERE expires_at < now()"); // tidy up old sessions
  await pool.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [hashToken(token), userId, expiresAt]);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable by JavaScript: an injected script cannot steal it
    secure: process.env.NODE_ENV === "production", // sent only over HTTPS in production
    sameSite: "lax", // not sent with requests that other sites start (protects against CSRF)
    path: "/",
    expires: expiresAt,
  });
}

/** Ends the session of this browser: the row is deleted (so the token is useless at once) and the cookie is removed. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) await pool.query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Who is logged in? Returns the user, or null. The cookie is NOT trusted by itself: its token must match a session row that has not expired.
 * cache() makes it run once per request, even when the layout, the page and an action all ask.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  if (rows.length === 0) return null;
  return { id: rows[0].id, name: rows[0].name, email: rows[0].email, createdAt: rows[0].created_at, sessionExpiresAt: rows[0].expires_at };
});

/** For a private page or a Server Action: returns the user, or sends the visitor to the login page. Call it FIRST, before reading any data. */
export async function requireUser(returnTo?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login");
  return user;
}
