// Creates the oauth2 schema and the oauth_client table, and registers the demo app (our React + API example).
//
//   yarn db:setup
//
// The client secret is generated here, written to ../server/.env (git-ignored, mode 600) for the API server, and only its
// hash goes into the database. It is never printed. Running the script again does nothing to an app that already exists.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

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
  await pool.query(readFileSync(resolve(here, "../db/001-oauth-client.sql"), "utf8"));
  console.log("Schema oauth2 and table oauth2.oauth_client are ready.");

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
} finally {
  await pool.end();
}
