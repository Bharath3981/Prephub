// The server's settings, in one place.
//
// parseEnv only DEFINES and CHECKS the settings (it reads no file and no process.env by itself), so it can be tried with
// any values. The last line applies it to the real environment. If anything is wrong the server stops at once and the
// message names every problem: the setting and the rule, never the value (a secret could be in it).
//
// Where the settings come from (see `yarn dev`):
//   ../../../api/.env   DATABASE_URL: the PrepHub database, the same one the authorization server uses
//   ./.env              this project's own file (git-ignored): OAUTH_CLIENT_ID and OAUTH_CLIENT_SECRET, written by
//                       `yarn db:setup` of the authorization server, plus optional overrides (see .env.example) and,
//                       when you want "Log in with Google", the GOOGLE_ settings
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

// One authorization server this app can log in with. "local" is our own example server and is always there; "google" is
// there only when its settings are given.
export type ProviderId = "local" | "google";

export interface ProviderConfig {
  id: ProviderId;
  label: string; // what the login page calls it
  issuer: string; // the authorization server's address, exactly as it names itself
  clientId: string; // this app's public name at the authorization server
  clientSecret: string; // the proof that a request really comes from this app: it never leaves the server
  redirectUri: string; // where the authorization server sends the user (and the code) back to
  scope: string; // what we ask the user to allow
  issParameter: boolean; // does this server add `iss` to the callback address (RFC 9207)? Ours does; Google, as far as we know, does not
}

export interface Env {
  port: number;
  databaseUrl: string;
  tokenEncryptionKey: Buffer; // 32 bytes: encrypts the refresh tokens kept in the session table (AES-256-GCM)
  oauth: ProviderConfig; // our own authorization server (the "local" provider). Kept under this name: the code still reads it
  google: ProviderConfig | null; // null when the GOOGLE_ settings are not given
  providers: ProviderConfig[]; // every provider that can be used: oauth first, then google when it is set
}

const GOOGLE_ISSUER = "https://accounts.google.com";
const GOOGLE_CALLBACK_PATH = "/api/auth/google/callback"; // the one address this server answers for Google (see route.auth.ts)
const GOOGLE_MIN_SECRET_LENGTH = 16;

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

  // ---- Google (optional) ----
  // Either none of the GOOGLE_ settings is given (no Google login), or the client id and the secret both are. One of them
  // alone is a mistake we report, instead of quietly leaving the Google button out.
  const googleClientId = read(source, "GOOGLE_CLIENT_ID");
  const googleClientSecret = read(source, "GOOGLE_CLIENT_SECRET");
  const googleRedirectInput = read(source, "GOOGLE_REDIRECT_URI");
  let google: ProviderConfig | null = null;
  if (googleClientId || googleClientSecret || googleRedirectInput) {
    if (!googleClientId) problems.push("GOOGLE_CLIENT_ID: is not set, but other GOOGLE_ settings are. Set all of them or none.");
    if (!googleClientSecret) {
      problems.push("GOOGLE_CLIENT_SECRET: is not set, but other GOOGLE_ settings are. Set all of them or none.");
    } else if (googleClientSecret.length < GOOGLE_MIN_SECRET_LENGTH) {
      problems.push(`GOOGLE_CLIENT_SECRET: is too short (at least ${GOOGLE_MIN_SECRET_LENGTH} characters).`);
    }

    // Without a setting, the Google callback sits next to ours, on the same site.
    const googleRedirectUri = googleRedirectInput ?? googleDefaultRedirectUri(redirectUri);
    if (!isHttpUrl(googleRedirectUri)) {
      problems.push("GOOGLE_REDIRECT_URI: must be an http(s) address without a #fragment.");
    } else if (new URL(googleRedirectUri).pathname !== GOOGLE_CALLBACK_PATH) {
      problems.push(`GOOGLE_REDIRECT_URI: the path must be ${GOOGLE_CALLBACK_PATH}: this server answers Google only there (only the site may differ).`);
    } else if (googleRedirectUri === redirectUri) {
      problems.push("GOOGLE_REDIRECT_URI: must differ from OAUTH_REDIRECT_URI (each provider has its own callback address).");
    } else if (isHttpUrl(redirectUri) && new URL(googleRedirectUri).origin !== new URL(redirectUri).origin) {
      // The cookies and the origin check of this server are made for ONE site.
      problems.push("GOOGLE_REDIRECT_URI: must be on the same site (scheme, host and port) as OAUTH_REDIRECT_URI.");
    }

    if (googleClientId && googleClientSecret) {
      google = {
        id: "google",
        label: "Google",
        issuer: GOOGLE_ISSUER,
        clientId: googleClientId,
        clientSecret: googleClientSecret,
        redirectUri: googleRedirectUri,
        scope: "openid profile email",
        issParameter: false,
      };
    }
  }

  if (problems.length > 0 || !databaseUrl || !clientId || !clientSecret || !tokenEncryptionKey) {
    throw new ConfigError(`Invalid configuration:\n${problems.map((line) => `  - ${line}`).join("\n")}`);
  }

  const oauth: ProviderConfig = { id: "local", label: "our authorization server", issuer, clientId, clientSecret, redirectUri, scope, issParameter: true };

  return {
    // 5004 is chosen so it does not clash with the other examples (the JWT example uses 5003).
    port: 5004,
    databaseUrl,
    tokenEncryptionKey,
    oauth,
    google,
    providers: google ? [oauth, google] : [oauth],
  };
}

// The Google callback next to ours: same site, own path. (Only used when GOOGLE_REDIRECT_URI is not given.)
function googleDefaultRedirectUri(localRedirectUri: string): string {
  try {
    return `${new URL(localRedirectUri).origin}${GOOGLE_CALLBACK_PATH}`;
  } catch {
    return `http://localhost:5178${GOOGLE_CALLBACK_PATH}`;
  }
}

export const env = parseEnv(process.env);
