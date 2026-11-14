// One connection pool for the whole process. Every query borrows a connection from it and gives it back;
// we never open a new connection per request. The repo files import this pool, and no other layer touches the database.
import pg from "pg";
import { env } from "../config/env.js";

export const pool = new pg.Pool({ connectionString: env.databaseUrl, max: 5 });

// An idle connection can fail (for example when Postgres restarts). Without a listener this event would crash the process.
pool.on("error", (error) => console.error("Unexpected Postgres pool error:", error.message));
