// What we know about each authorization server we log in with (our own, Google): where its endpoints are, and its public keys.
// Everything is kept PER ISSUER: two providers never share a cache entry.
// A service knows nothing about HTTP requests of OUR clients: this one only talks to the authorization server.
//
// Nothing is typed in by hand except the issuer. The authorization server publishes a "discovery document"
// (OpenID Connect Discovery) at <issuer>/.well-known/openid-configuration, and we read the endpoints from there.
import { createRemoteJWKSet } from "jose";
import type { JWTVerifyGetKey } from "jose";
import type { ProviderConfig } from "../config/env.js";
import { BadGatewayError } from "../errors/error.app.js";

// The parts of the discovery document this app needs.
export interface ProviderMetadata {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  userinfo_endpoint: string;
  jwks_uri: string;
}

const REQUEST_TIMEOUT_MS = 5_000; // a slow or hanging authorization server must not hang our own requests
const MAX_DOCUMENT_BYTES = 100_000; // a discovery document is small; refuse a huge answer
const METADATA_TTL_MS = 5 * 60 * 1000; // read it again after five minutes

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

// Reads and CHECKS the discovery document of `issuer`. Throws a BadGatewayError when anything is wrong.
export async function loadProviderMetadata(issuer: string): Promise<ProviderMetadata> {
  const url = `${issuer}/.well-known/openid-configuration`;

  let text: string;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      redirect: "error", // a discovery document that redirects somewhere else is not what we configured
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    text = await response.text();
  } catch {
    throw new BadGatewayError("The authorization server did not answer.");
  }
  if (text.length > MAX_DOCUMENT_BYTES) throw new BadGatewayError("The authorization server sent an invalid discovery document.");

  let document: unknown;
  try {
    document = JSON.parse(text);
  } catch {
    throw new BadGatewayError("The authorization server sent an invalid discovery document.");
  }
  if (!isRecord(document)) throw new BadGatewayError("The authorization server sent an invalid discovery document.");

  // The document must say that it belongs to THE issuer we asked. Otherwise a misconfigured or hostile server could hand us
  // the endpoints of another one (the start of a "mix-up" attack).
  if (document.issuer !== issuer) {
    throw new BadGatewayError("The discovery document names a different issuer than the one configured.");
  }

  // Every endpoint must be an address with the SAME scheme as the issuer: an https issuer must not point us to plain http.
  const issuerScheme = new URL(issuer).protocol;
  const endpoint = (name: string): string => {
    const value = document[name];
    try {
      if (typeof value === "string" && new URL(value).protocol === issuerScheme) return value;
    } catch {
      // not an address: fall through
    }
    throw new BadGatewayError(`The discovery document has no valid ${name}.`);
  };

  // We use the authorization code flow with PKCE (S256) only, so the server must support it.
  const responseTypes = document.response_types_supported;
  if (!Array.isArray(responseTypes) || !responseTypes.includes("code")) {
    throw new BadGatewayError("The authorization server does not support the authorization code flow.");
  }
  const challengeMethods = document.code_challenge_methods_supported;
  if (!Array.isArray(challengeMethods) || !challengeMethods.includes("S256")) {
    throw new BadGatewayError("The authorization server does not support PKCE with S256.");
  }

  return {
    issuer,
    authorization_endpoint: endpoint("authorization_endpoint"),
    token_endpoint: endpoint("token_endpoint"),
    userinfo_endpoint: endpoint("userinfo_endpoint"),
    jwks_uri: endpoint("jwks_uri"),
  };
}

// ---- what the rest of the app uses ----

const cached = new Map<string, { metadata: ProviderMetadata; expiresAt: number }>(); // by issuer
const loading = new Map<string, Promise<ProviderMetadata>>(); // by issuer

// The metadata of this provider's authorization server. Read once, kept for five minutes. A failure is NOT kept: the next
// request tries again. Requests that arrive while it is loading share one read.
export function getProviderMetadata(provider: ProviderConfig): Promise<ProviderMetadata> {
  const { issuer } = provider;
  const hit = cached.get(issuer);
  if (hit && hit.expiresAt > Date.now()) return Promise.resolve(hit.metadata);

  let pending = loading.get(issuer);
  if (!pending) {
    pending = loadProviderMetadata(issuer)
      .then((metadata) => {
        cached.set(issuer, { metadata, expiresAt: Date.now() + METADATA_TTL_MS });
        return metadata;
      })
      .finally(() => {
        loading.delete(issuer);
      });
    loading.set(issuer, pending);
  }
  return pending;
}

// The public keys of this provider, for checking the ID token's signature. jose fetches the key list from jwks_uri when it
// needs it, keeps it, and fetches it again when a token names a key id it does not know (a key change).
const jwks = new Map<string, { uri: string; keys: JWTVerifyGetKey }>(); // by issuer

export async function getJwks(provider: ProviderConfig): Promise<JWTVerifyGetKey> {
  const { jwks_uri } = await getProviderMetadata(provider);
  let entry = jwks.get(provider.issuer);
  if (!entry || entry.uri !== jwks_uri) {
    entry = { uri: jwks_uri, keys: createRemoteJWKSet(new URL(jwks_uri), { timeoutDuration: REQUEST_TIMEOUT_MS, cooldownDuration: 30_000 }) };
    jwks.set(provider.issuer, entry);
  }
  return entry.keys;
}
