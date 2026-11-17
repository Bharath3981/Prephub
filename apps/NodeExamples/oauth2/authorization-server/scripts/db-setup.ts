// Sets up everything the authorization server keeps in the database, in the "oauth2" schema:
//   - the tables (every db/*.sql file, in order)
//   - the demo app (our React + API example) in oauth_client
//   - the demo people in auth_user (see scripts/seed-users.ts)
//
//   yarn db:setup
//
// The client secret is generated here, written to ../server/.env (git-ignored, mode 600) for the API server, and only its
// hash goes into the database. It is never printed. Running the script again does nothing to an app that already exists.
import { createHash, randomBytes } from "node:crypto";
import { chmodSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import pg from "pg";
import { SEED_USERS } from "./seed-users.js";

const here = dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set. Run this with `yarn db:setup`: it loads apps/api/.env.");

const DEMO = {
  clientId: "oauth2-demo-web",
  name: "OAuth 2.0 Demo",
  // The browser is sent back to the React app's address, and Vite forwards /api to the API server (port 5004).
  redirectUris: ["http://localhost:5178/api/auth/callback"],
  allowedScopes: ["openid", "profile", "email"],
};

const apiEnvFile = resolve(here, "../../server/.env");

const pool = new pg.Pool({ connectionString: databaseUrl });
try {
  // every db/*.sql file, in name order (001, 002, ...). Each one can safely run again.
  const dbDir = resolve(here, "../db");
  for (const file of readdirSync(dbDir).filter((name) => name.endsWith(".sql")).sort()) {
    await pool.query(readFileSync(resolve(dbDir, file), "utf8"));
    console.log(`Applied ${file}`);
  }

  const existing = await pool.query("SELECT 1 FROM oauth2.oauth_client WHERE client_id = $1", [DEMO.clientId]);
  if (existing.rowCount === 1) {
    console.log(`The app "${DEMO.clientId}" is already registered: nothing changed.`);
  } else {
    const secret = randomBytes(32).toString("base64url");
    const hash = createHash("sha256").update(secret).digest("hex");
    await pool.query(
      `INSERT INTO oauth2.oauth_client (client_id, name, client_secret_hash, redirect_uris, allowed_scopes)
       VALUES ($1, $2, $3, $4, $5)`,
      [DEMO.clientId, DEMO.name, hash, DEMO.redirectUris, DEMO.allowedScopes],
    );

    // The API server will read these two lines when it learns to log in. The file is git-ignored.
    const lines = [`OAUTH_CLIENT_ID=${DEMO.clientId}`, `OAUTH_CLIENT_SECRET=${secret}`];
    const kept = existsSync(apiEnvFile)
      ? readFileSync(apiEnvFile, "utf8").split("\n").filter((line) => line && !line.startsWith("OAUTH_CLIENT_"))
      : [];
    writeFileSync(apiEnvFile, [...kept, ...lines].join("\n") + "\n");
    chmodSync(apiEnvFile, 0o600);
    console.log(`Registered "${DEMO.clientId}". Its secret was written to oauth2/server/.env (not printed).`);
  }

  // The demo people. A person who already exists is left as it is (the password is not changed).
  // bcrypt cost 12: each +1 doubles the work, so guessing stolen hashes gets expensive.
  let created = 0;
  for (const user of SEED_USERS) {
    const hash = await bcrypt.hash(user.password, 12);
    const result = await pool.query(
      `INSERT INTO oauth2.auth_user (email, name, password_hash, disabled)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [user.email.toLowerCase(), user.name, hash, user.disabled],
    );
    created += result.rowCount ?? 0;
  }
  console.log(`Demo people: ${created} added, ${SEED_USERS.length - created} already there.`);
} finally {
  await pool.end();
}
