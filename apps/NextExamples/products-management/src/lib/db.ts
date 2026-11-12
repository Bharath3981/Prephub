import { Pool } from "pg";

// The connection to Postgres. Only code that runs on the SERVER may import this file (pages, layouts, server actions).
// DATABASE_URL comes from .env.local. It does not start with NEXT_PUBLIC_, so it is never sent to the browser.

// One pool of connections for the whole app. In development, hot reload runs this file again and again;
// keeping the pool on globalThis stops it from opening a new pool (and new connections) on every reload.
const globalForPool = globalThis as unknown as { pgPool?: Pool };

export const pool = globalForPool.pgPool ?? new Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== "production") globalForPool.pgPool = pool;
