// One connection pool for the whole process. Every query borrows a connection from it and gives it back;
// we never open a new connection per request.
import pg from "pg";

// `yarn dev` loads this from ../../../api/.env, so the example talks to the same `prephub` database as the PrepHub API.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Run the server with `yarn dev` (it loads apps/api/.env).");
}

export const pool = new pg.Pool({ connectionString, max: 5 });

// An idle connection can fail (for example when Postgres restarts). Without a listener this event would crash the process.
pool.on("error", (error) => console.error("Unexpected Postgres pool error:", error.message));
