// The settings of the server, read once at start-up and checked against config/env.schema.ts.
// If anything is missing or weak, this throws and the server does not start.
//
// `yarn dev` loads two files: apps/api/.env (for DATABASE_URL, so the example uses the same `prephub` database as the PrepHub API)
// and this project's own server/.env (for EXAMPLE_JWT_SECRET and the other EXAMPLE_ settings). See .env.example.
import { parseEnv } from "./env.schema.js";

export const env = parseEnv(process.env);
