// One connection pool for the whole server. Every repo that talks to Postgres imports `pool` from here.
import pg from "pg";
import { env } from "../config/env.js";

export const pool = new pg.Pool({ connectionString: env.databaseUrl });
