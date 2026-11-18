// Making the three tokens that /token hands out. A service knows nothing about HTTP.
//
//   access token    a signed JWT (RS256). The app sends it to the API. Short-lived.
//   ID token        a signed JWT (RS256) for the APP: it says who logged in. The app reads it; it never goes to an API.
//   refresh token   a random string. The app keeps it to ask for a new access token later. Only its hash is stored here.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { env } from "../config/env.js";
import * as refreshTokenRepo from "../repos/repo.refresh-token.js";
import { ALGORITHM, keyId, signingKey, verificationKey } from "./service.key.js";

export interface TokenSubject {
  userId: string;
  name: string;
  email: string;
}

// The access token. `typ: at+jwt` says what kind of JWT this is (RFC 9068), so an ID token cannot be used in its place.
// The payload is READABLE by anybody, so it holds ids and the scope, never personal data.
export function signAccessToken(subject: TokenSubject, clientId: string, scope: string): Promise<string> {
  return new SignJWT({ scope, client_id: clientId })
    .setProtectedHeader({ alg: ALGORITHM, typ: "at+jwt", kid: keyId })
    .setIssuer(env.issuer) // iss: who made it
    // aud: the resources this token may be sent to: the API, and our own /userinfo. Each resource accepts only a token that
    // names it, so a token made for one resource cannot be replayed at another.
    .setAudience([env.apiAudience, env.userinfoAudience])
    .setSubject(subject.userId) // sub: the user
    .setJti(randomUUID()) // jti: a unique id for this token
    .setIssuedAt()
    .setExpirationTime(`${env.accessTokenTtlSeconds}s`)
    .sign(signingKey);
}

// What a valid access token tells us.
export interface AccessTokenClaims {
  userId: string;
  clientId: string;
  scope: string;
}

// Checks an access token that THIS server made, for the resource named by `audience`. Throws when anything is wrong
// (a bad signature, expired, another issuer or audience, not an access token); the caller says only "invalid token".
export async function verifyAccessToken(token: string, audience: string): Promise<AccessTokenClaims> {
  const { payload } = await jwtVerify(token, verificationKey, {
    algorithms: [ALGORITHM], // ONLY RS256: never trust the algorithm the token names itself
    issuer: env.issuer, // must be made by us
    audience, // must be meant for THIS resource
    typ: "at+jwt", // must be an access token (an ID token has typ JWT)
    requiredClaims: ["sub", "scope", "client_id", "jti", "exp"],
  });
  if (typeof payload.sub !== "string" || typeof payload.scope !== "string" || typeof payload.client_id !== "string") {
    throw new Error("claims have the wrong type");
  }
  return { userId: payload.sub, clientId: payload.client_id, scope: payload.scope };
}

// The ID token (OpenID Connect): who logged in, for the APP. Its audience is the app itself (client_id).
//   nonce     the random value the app sent at /authorize, so the app knows this answer belongs to its own request
//   at_hash   the left half of the SHA-256 of the access token: it ties this ID token to that access token
//   name, email   only when the user allowed the `profile` and `email` scopes
export function signIdToken(subject: TokenSubject, clientId: string, scope: string, nonce: string | null, accessToken: string): Promise<string> {
  const scopes = scope.split(" ");
  const atHash = createHash("sha256").update(accessToken).digest().subarray(0, 16).toString("base64url");

  const claims: Record<string, unknown> = { at_hash: atHash };
  if (nonce) claims.nonce = nonce;
  if (scopes.includes("profile")) claims.name = subject.name;
  if (scopes.includes("email")) claims.email = subject.email;

  return new SignJWT(claims)
    .setProtectedHeader({ alg: ALGORITHM, typ: "JWT", kid: keyId })
    .setIssuer(env.issuer)
    .setAudience(clientId)
    .setSubject(subject.userId)
    .setIssuedAt()
    .setExpirationTime(`${env.idTokenTtlSeconds}s`)
    .sign(signingKey);
}

// The refresh token: 32 random bytes (256 bits), as text. It says nothing; it can only be looked up. We keep its hash.
// `familyId` is the authorization code it came from: a replay of that code cancels every token of the family.
// `expiresAt` is given when a token is rotated: the new one keeps the limit of the first, so using tokens never makes a login
// last longer than it was allowed to. Without it, the token gets the full lifetime (a new login).
export async function issueRefreshToken(userId: string, clientId: string, scope: string, familyId: string, expiresAt?: Date): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  expiresAt ??= new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000);
  await refreshTokenRepo.create({ token, familyId, clientId, userId, scope, expiresAt });
  return token;
}
