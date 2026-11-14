// The settings of the server, read once at start-up. The server refuses to start without them.
// `yarn dev` loads DATABASE_URL from ../../../api/.env, so the example uses the same `prephub` database as the PrepHub API.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Run the server with `yarn dev` (it loads apps/api/.env).");
}

export const env = Object.freeze({
  port: 5003,
  databaseUrl,
});
