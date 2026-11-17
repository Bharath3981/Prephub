// The server's settings, in one place.
//
// DATABASE_URL is not in a file of this project. `yarn dev` loads it from ../../../api/.env (the PrepHub API's file),
// so this example uses the same `prephub` database. If it is missing the server stops at once, with a clear message.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Start the server with `yarn dev`: it loads apps/api/.env.");
}

export const env = {
  // 5004 is chosen so it does not clash with the other examples (the JWT example uses 5003).
  port: 5004,
  databaseUrl,
};
