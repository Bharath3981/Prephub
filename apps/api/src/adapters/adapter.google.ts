import { createHash, createPublicKey, type KeyObject } from "node:crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { GoogleLoginError } from "../errors/error.app.js";

/**
 * Everything that talks to Google (the Adapter boundary): the address we send the browser to, the code-for-token
 * exchange, and the check of the ID token. The rest of the app only sees `GoogleProfile`.
 */
const AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const ISSUERS: [string, string] = ["https://accounts.google.com", "accounts.google.com"]; // Google uses both
const TIMEOUT_MS = 5_000; // a slow Google must not hang our requests
const KEYS_TTL_MS = 60 * 60 * 1000;

export interface GoogleProfile {
  /** Google's permanent id for this account. */
  sub: string;
  /** Lowercased, like every email in our database. */
  email: string;
  emailVerified: boolean;
  /** The display name, when Google sends one. */
  name?: string;
  /** Set only for Google Workspace accounts (the organisation's domain). */
  hostedDomain?: string;
}

/** The redirect address registered at Google. It goes through the web app, so the cookies belong to that site. */
export const redirectUri = (): string => new URL("/api/v1/auth/google/callback", env.WEB_URL).href;

const credentials = () => {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = env;
  if (!clientId || !clientSecret) throw new GoogleLoginError("failed", "google_not_configured");
  return { clientId, clientSecret };
};

export const isConfigured = (): boolean => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

/** Step 1: where the browser goes. Only public values; the secret and the PKCE verifier are not in it. */
export const buildAuthorizeUrl = (input: { state: string; nonce: string; codeVerifier: string }): string => {
  const url = new URL(AUTHORIZE_URL);
  url.search = new URLSearchParams({
    client_id: credentials().clientId,
    redirect_uri: redirectUri(),
    response_type: "code", // authorization code flow
    scope: "openid email profile", // openid = give us an ID token (OpenID Connect); profile = the name
    state: input.state,
    nonce: input.nonce,
    code_challenge: createHash("sha256").update(input.codeVerifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.href;
};

const request = async (url: string, init?: RequestInit): Promise<unknown> => {
  let response: Response;
  try {
    response = await fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new GoogleLoginError("failed", "google_unreachable");
  }
  if (!response.ok) throw new GoogleLoginError("failed", `google_answered_${response.status}`);
  return response.json().catch(() => {
    throw new GoogleLoginError("failed", "google_sent_invalid_json");
  });
};

const TokenAnswerSchema = z.object({ id_token: z.string() });

/**
 * Step 3: trade the one-time code for tokens, server to server. It carries what the browser never saw: the client
 * secret and the PKCE verifier. We only need the ID token; the access token is ignored because we call no Google API.
 */
export const exchangeCode = async (code: string, codeVerifier: string): Promise<string> => {
  const { clientId, clientSecret } = credentials();
  const body = await request(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      code_verifier: codeVerifier,
      redirect_uri: redirectUri(),
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  const parsed = TokenAnswerSchema.safeParse(body);
  if (!parsed.success) throw new GoogleLoginError("failed", "no_id_token");
  return parsed.data.id_token;
};

const KeyListSchema = z.object({ keys: z.array(z.object({ kid: z.string(), kty: z.string() }).passthrough()) });

let keyCache: { keys: Map<string, KeyObject>; expiresAt: number } | undefined;

/** Google's public signing keys, by key id. They rotate, so an unknown id means "download the list again". */
const publicKey = async (kid: string): Promise<KeyObject> => {
  const cached = keyCache && keyCache.expiresAt > Date.now() ? keyCache.keys.get(kid) : undefined;
  if (cached) return cached;

  const parsed = KeyListSchema.safeParse(await request(KEYS_URL));
  if (!parsed.success) throw new GoogleLoginError("failed", "invalid_key_list");
  const keys = new Map(parsed.data.keys.map((k) => [k.kid, createPublicKey({ key: k, format: "jwk" })]));
  keyCache = { keys, expiresAt: Date.now() + KEYS_TTL_MS };

  const key = keys.get(kid);
  if (!key) throw new GoogleLoginError("failed", "unknown_signing_key");
  return key;
};

const ClaimsSchema = z.object({
  sub: z.string().min(1).max(255),
  exp: z.number(), // jsonwebtoken only checks expiry when the claim exists, so require it
  nonce: z.string(),
  email: z.string().email(),
  email_verified: z.boolean(),
  hd: z.string().optional(),
  name: z.string().optional(),
});

/**
 * Step 4: believe the ID token only if the signature is Google's (RS256 only), it was issued by Google, FOR our
 * client id, is not expired, and carries the nonce we made for this very login.
 */
export const verifyIdToken = async (idToken: string, expectedNonce: string): Promise<GoogleProfile> => {
  const kid = jwt.decode(idToken, { complete: true })?.header.kid;
  if (!kid) throw new GoogleLoginError("failed", "id_token_without_key_id");
  const key = await publicKey(kid);

  let payload: unknown;
  try {
    payload = jwt.verify(idToken, key, {
      algorithms: ["RS256"],
      issuer: ISSUERS,
      audience: credentials().clientId,
      clockTolerance: 5,
    });
  } catch {
    throw new GoogleLoginError("failed", "invalid_id_token");
  }

  const claims = ClaimsSchema.safeParse(payload);
  if (!claims.success) throw new GoogleLoginError("failed", "incomplete_id_token");
  if (claims.data.nonce !== expectedNonce) throw new GoogleLoginError("failed", "nonce_mismatch");

  return {
    sub: claims.data.sub,
    email: claims.data.email.toLowerCase(),
    emailVerified: claims.data.email_verified,
    name: claims.data.name,
    hostedDomain: claims.data.hd,
  };
};
