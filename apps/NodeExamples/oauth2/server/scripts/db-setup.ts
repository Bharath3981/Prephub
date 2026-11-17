// Creates what this app keeps in the database, in the "oauth2_app" schema (every db/*.sql file, in name order).
//
//   yarn db:setup
//
// Safe to run more than once. It uses DATABASE_URL from apps/api/.env, like `yarn dev`.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set. Run this with `yarn db:setup`: it loads apps/api/.env.");

const dbDir = resolve(dirname(fileURLToPath(import.meta.url)), "../db");

const pool = new pg.Pool({ connectionString: databaseUrl });
try {
  for (const file of readdirSync(dbDir).filter((name) => name.endsWith(".sql")).sort()) {
    await pool.query(readFileSync(resolve(dbDir, file), "utf8"));
    console.log(`Applied ${file}`);
  }
} finally {
  await pool.end();
}
