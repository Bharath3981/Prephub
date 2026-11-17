// The server's settings, in one place.
//
// The issuer is this server's own address. It goes into every token as the `iss` claim, and into the discovery document,
// so the apps that trust us can check that a token really came from here. It must not change between runs.
const PORT = 5005;

export const env = {
  port: PORT,
  issuer: `http://localhost:${PORT}`,
};
