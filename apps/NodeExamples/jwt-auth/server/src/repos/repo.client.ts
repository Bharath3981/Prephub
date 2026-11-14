// One connection pool for the whole process. Every query borrows a connection from it and gives it back;
// we never open a new connection per request. The repos receive this pool, and no other layer touches the database.
import pg from "pg";
import { env } from "../config/env.js";

export const pool = new pg.Pool({ connectionString: env.databaseUrl, max: 5 });

// An idle connection can fail (for example when Postgres restarts). Without a listener this event would crash the process.
pool.on("error", (error) => console.error("Unexpected Postgres pool error:", error.message));

// The only part of the pool the repos need: `query`. A test can pass a fake with the same shape.
export type Db = Pick<pg.Pool, "query">;
