// The server's settings, in one place.
//
// The issuer is this server's own address. It goes into every token as the `iss` claim, and into the discovery document,
// so the apps that trust us can check that a token really came from here. It must not change between runs.
const PORT = 5005;

// DATABASE_URL is not in a file of this project. `yarn dev` loads it from ../../../api/.env (the PrepHub API's file),
// so this server uses the same `prephub` database. If it is missing the server stops at once, with a clear message.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Start the server with `yarn dev`: it loads apps/api/.env.");
}

export const env = {
  port: PORT,
  issuer: `http://localhost:${PORT}`,
  databaseUrl,

  // Who an ACCESS token is for: the API that will accept it (`aud`). An ID token is for the app that logged the user in.
  apiAudience: "oauth2-demo-api",
  // /userinfo is a resource of this server, so an access token that may be used there names it as an audience too.
  userinfoAudience: `http://localhost:${PORT}/userinfo`,
  accessTokenTtlSeconds: 10 * 60, // short, so a stolen one stops working quickly
  idTokenTtlSeconds: 10 * 60,
  refreshTokenTtlDays: 30,
};
