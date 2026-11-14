// Sets the password of an existing user (the demo user from db/seed.sql). Run it with:  yarn user:set-password
// It reads DATABASE_URL, DEMO_USER_EMAIL and DEMO_USER_PASSWORD from .env.local. The password is never printed.
// To use another password: change DEMO_USER_PASSWORD in .env.local and run it again. It also logs that user out everywhere.
import pg from "pg";
import { hashPassword } from "../src/lib/password.ts";

const { DATABASE_URL, DEMO_USER_EMAIL, DEMO_USER_PASSWORD } = process.env;
if (!DATABASE_URL || !DEMO_USER_EMAIL || !DEMO_USER_PASSWORD) {
  console.error("Set DATABASE_URL, DEMO_USER_EMAIL and DEMO_USER_PASSWORD in .env.local first (see .env.example).");
  process.exit(1);
}
if (DEMO_USER_PASSWORD.length < 10) {
  console.error("DEMO_USER_PASSWORD must be at least 10 characters.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();
try {
  const email = DEMO_USER_EMAIL.trim().toLowerCase();
  const result = await client.query("UPDATE users SET password_hash = $2 WHERE email = $1 RETURNING id", [email, await hashPassword(DEMO_USER_PASSWORD)]);
  if (result.rowCount !== 1) {
    console.error(`No user with the e-mail ${email}. Run yarn db:setup first.`);
    process.exit(1);
  }
  await client.query("DELETE FROM sessions WHERE user_id = $1", [result.rows[0].id]); // a new password ends the old sessions
  await client.query("DELETE FROM login_attempts WHERE email = $1", [email]);
  console.log(`Password set for ${email}.`);
} finally {
  await client.end();
}
