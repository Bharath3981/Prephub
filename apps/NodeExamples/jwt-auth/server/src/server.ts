// Starts the server: checks the database, then listens.
//
// Run it:   yarn dev      (port 5003; the database URL comes from apps/api/.env)
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./repos/repo.client.js";

// Fail at start-up, with a clear message, if the database cannot be reached.
await pool.query("SELECT 1");
console.log("Connected to Postgres");

createApp().listen(env.port, () => console.log(`JWT example API on http://localhost:${env.port}`));
