import { pool } from "./db";

/** The id and the password hash of the user with this e-mail, or null. Only the login uses it: never send it to the browser. */
export async function findUserForLogin(email: string): Promise<{ id: number; passwordHash: string | null } | null> {
  const { rows } = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [email]);
  return rows.length === 0 ? null : { id: rows[0].id, passwordHash: rows[0].password_hash };
}

export async function updateUserName(userId: number, name: string): Promise<void> {
  await pool.query("UPDATE users SET name = $2 WHERE id = $1", [userId, name]);
}

// Slows down password guessing: 5 failed attempts for an e-mail in 15 minutes lock that e-mail until the window passes.
// Failures are counted for every e-mail text (also for e-mails that do not exist), so the lock does not reveal which accounts exist.
// (A real app would also limit per IP address and per device. Locking by e-mail alone can be abused to lock somebody out.)
const MAX_FAILED_ATTEMPTS = 5;

export async function isLockedOut(email: string): Promise<boolean> {
  const { rows } = await pool.query(
    "SELECT count(*)::int AS failures FROM login_attempts WHERE email = $1 AND attempted_at > now() - interval '15 minutes'",
    [email],
  );
  return rows[0].failures >= MAX_FAILED_ATTEMPTS;
}

export async function recordFailedLogin(email: string): Promise<void> {
  await pool.query("DELETE FROM login_attempts WHERE attempted_at < now() - interval '1 day'"); // keep the table small
  await pool.query("INSERT INTO login_attempts (email) VALUES ($1)", [email]);
}

export async function clearFailedLogins(email: string): Promise<void> {
  await pool.query("DELETE FROM login_attempts WHERE email = $1", [email]);
}
