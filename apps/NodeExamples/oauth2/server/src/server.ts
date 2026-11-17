import { app } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./repos/repo.client.js";

// Check the database first: better to stop at startup than to fail on the first request.
await pool.query("SELECT 1");
console.log("Connected to Postgres");

app.listen(env.port, () => {
  console.log(`OAuth 2.0 example API on http://localhost:${env.port}`);
});
