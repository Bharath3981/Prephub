// The server's settings, in one place.
//
// parseEnv only DEFINES and CHECKS the settings (it reads no file and no process.env by itself), so it can be tried with
// any values. The last line applies it to the real environment. If anything is wrong the server stops at once and the
// message names every problem: the setting and the rule, never the value (a secret could be in it).
//
// Where the settings come from (see `yarn dev`):
//   ../../../api/.env   DATABASE_URL: the PrepHub database, the same one the authorization server uses
//   ./.env              this project's own file (git-ignored): OAUTH_CLIENT_ID and OAUTH_CLIENT_SECRET, written by
//                       `yarn db:setup` of the authorization server, plus optional overrides (see .env.example)
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export interface Env {
  port: number;
  databaseUrl: string;
  tokenEncryptionKey: Buffer; // 32 bytes: encrypts the refresh tokens kept in the session table (AES-256-GCM)
  oauth: {
    issuer: string; // the authorization server's address, exactly as it names itself
    clientId: string; // this app's public name at the authorization server
    clientSecret: string; // the proof that a request really comes from this app: it never leaves the server
    redirectUri: string; // where the authorization server sends the user (and the code) back to
    scope: string; // what we ask the user to allow
  };
}

// "http://localhost:5005" is fine; "http://localhost:5005/" is not: the issuer is compared as TEXT with what the
// authorization server says about itself, so there must be exactly one way to write it.
const isOrigin = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin === value;
  } catch {
    return false;
  }
};

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && !url.hash;
  } catch {
    return false;
  }
};

// A line like `OAUTH_SCOPE=` in a .env file gives "". Treat it as "not set", so the default applies.
const read = (source: Record<string, string | undefined>, name: string): string | undefined => {
  const value = source[name]?.trim();
  return value ? value : undefined;
};

const MIN_SECRET_LENGTH = 32;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const problems: string[] = [];

  const databaseUrl = read(source, "DATABASE_URL");
  if (!databaseUrl) problems.push("DATABASE_URL: is not set. Start the server with `yarn dev`: it loads apps/api/.env.");

  // A random 32-byte key as base64 (made with `openssl rand -base64 32`). Whoever has it can read the stored refresh tokens.
  const encryptionKeyText = read(source, "TOKEN_ENCRYPTION_KEY");
  const tokenEncryptionKey = encryptionKeyText ? Buffer.from(encryptionKeyText, "base64") : null;
  if (!encryptionKeyText) {
    problems.push("TOKEN_ENCRYPTION_KEY: is not set. Make one with `openssl rand -base64 32` and put it in ./.env (see .env.example).");
  } else if (tokenEncryptionKey?.length !== 32) {
    problems.push("TOKEN_ENCRYPTION_KEY: must be 32 random bytes as base64 (`openssl rand -base64 32`).");
  }

  const issuer = read(source, "OAUTH_ISSUER") ?? "http://localhost:5005";
  if (!isOrigin(issuer)) {
    problems.push("OAUTH_ISSUER: must be an origin such as http://localhost:5005 (scheme, host and optional port; no path, no trailing slash).");
  }

  const clientId = read(source, "OAUTH_CLIENT_ID");
  if (!clientId) problems.push("OAUTH_CLIENT_ID: is not set. Run `yarn db:setup` in the authorization server: it writes ./.env.");

  const clientSecret = read(source, "OAUTH_CLIENT_SECRET");
  if (!clientSecret) {
    problems.push("OAUTH_CLIENT_SECRET: is not set. Run `yarn db:setup` in the authorization server: it writes ./.env.");
  } else if (clientSecret.length < MIN_SECRET_LENGTH) {
    problems.push(`OAUTH_CLIENT_SECRET: is too short (at least ${MIN_SECRET_LENGTH} characters).`);
  }

  const redirectUri = read(source, "OAUTH_REDIRECT_URI") ?? "http://localhost:5178/api/auth/callback";
  if (!isHttpUrl(redirectUri)) problems.push("OAUTH_REDIRECT_URI: must be an http(s) address without a #fragment.");

  const scope = read(source, "OAUTH_SCOPE") ?? "openid profile email";
  if (!scope.split(" ").includes("openid")) problems.push("OAUTH_SCOPE: must include openid (we log in with OpenID Connect).");

  if (problems.length > 0 || !databaseUrl || !clientId || !clientSecret || !tokenEncryptionKey) {
    throw new ConfigError(`Invalid configuration:\n${problems.map((line) => `  - ${line}`).join("\n")}`);
  }

  return {
    // 5004 is chosen so it does not clash with the other examples (the JWT example uses 5003).
    port: 5004,
    databaseUrl,
    tokenEncryptionKey,
    oauth: { issuer, clientId, clientSecret, redirectUri, scope },
  };
}

export const env = parseEnv(process.env);
