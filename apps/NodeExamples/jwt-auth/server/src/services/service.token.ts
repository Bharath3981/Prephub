// Everything about tokens lives here. A service knows nothing about HTTP.
// This file so far: creating and checking the ACCESS token (a signed JWT). The refresh token: created (S4.4) and hashed (S4.5) here.
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { env } from "../config/env.js";
import { UnauthorizedError } from "../errors/error.app.js";

// HS256 = HMAC with SHA-256: one shared secret both signs and checks. Fine here, because only this server uses the token.
const ALGORITHM = "HS256";

// jose wants the secret as bytes, not as text.
const secretKey = new TextEncoder().encode(env.jwt.secret);

export interface AccessTokenInput {
  userId: string; // who:   becomes the `sub` claim
  sessionId: string; // which login: becomes the `sid` claim, so one login can be revoked without touching the others
}

// A JWT is three base64url parts: header.payload.signature. Anybody can READ the payload; only the secret can SIGN it.
// So the payload holds identifiers only: no name, no email, no role. The server looks those up on every request,
// which also means a role change or a disabled account takes effect at once.
export async function signAccessToken(input: AccessTokenInput): Promise<string> {
  return new SignJWT({ sid: input.sessionId })
    .setProtectedHeader({ alg: ALGORITHM, typ: "at+jwt" }) // "at+jwt" says: this is an access token, not some other JWT
    .setIssuer(env.jwt.issuer) // iss: who made it
    .setAudience(env.jwt.audience) // aud: who it is for
    .setSubject(input.userId) // sub: the user
    .setJti(randomUUID()) // jti: a unique id for this one token
    .setIssuedAt() // iat: now
    .setExpirationTime(`${env.jwt.accessTtlSeconds}s`) // exp: short, so a stolen token dies quickly
    .sign(secretKey);
}

// What a valid access token tells us.
export interface AccessTokenClaims {
  userId: string;
  sessionId: string;
  tokenId: string;
}

// Checks a token and returns what is in it, or throws UnauthorizedError. The caller never learns WHY it failed
// (expired, tampered, wrong audience...): one message for every case, so an attacker learns nothing from it.
export async function verifyAccessToken(token: string): Promise<AccessTokenClaims> {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: [ALGORITHM], // ONLY HS256. Never trust the algorithm the token names itself (that is how "alg: none" attacks work)
      issuer: env.jwt.issuer, // must be made by us
      audience: env.jwt.audience, // must be meant for us
      typ: "at+jwt", // must be an access token, not another kind of JWT
      requiredClaims: ["sub", "sid", "jti", "exp"], // a token without these is not one of ours
    });
    // exp is checked by jwtVerify itself (a token past its exp is refused).
    if (typeof payload.sub !== "string" || typeof payload.sid !== "string" || typeof payload.jti !== "string") {
      throw new Error("claims have the wrong type");
    }
    return { userId: payload.sub, sessionId: payload.sid, tokenId: payload.jti };
  } catch {
    throw new UnauthorizedError("Invalid or expired token.");
  }
}

// ---- the refresh token ----
// Not a JWT. It is just 32 random bytes (256 bits): it says nothing about the user and cannot be read or forged, only
// looked up. The server keeps its hash in the "RefreshToken" table, so it can be revoked or rotated; a JWT could not be.
// randomBytes uses the operating system's secure random generator. Math.random() must NEVER be used for this.
const REFRESH_TOKEN_BYTES = 32;

// Returns a new token as text (base64url: letters, digits, - and _, safe in a cookie, 43 characters).
export function createRefreshToken(): string {
  return randomBytes(REFRESH_TOKEN_BYTES).toString("base64url");
}

// The database stores only this hash, never the token itself: if the table leaks, nobody can use it to refresh a session.
// SHA-256 is enough here (bcrypt is not needed): the token is 256 random bits, so there is nothing to guess, and the hash
// must be fast and always give the same result, because we find the row by hashing the cookie's token and looking it up.
// Returns 64 hex characters.
export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// ---- the CSRF token ----
// A random value plus its signature: "random.signature". The signature is an HMAC of the random part with our secret, so
// only THIS server can make a valid one. An attacker who manages to plant a cookie of his own still cannot invent a
// matching, signed pair. ("csrf:" is added before signing so that this signature can never be mistaken for another use of
// the same secret, such as the JWT signature.)
const CSRF_RANDOM_BYTES = 24;

const csrfSignature = (random: string): string => createHmac("sha256", env.jwt.secret).update(`csrf:${random}`).digest("base64url");

export function createCsrfToken(): string {
  const random = randomBytes(CSRF_RANDOM_BYTES).toString("base64url");
  return `${random}.${csrfSignature(random)}`;
}

// Did WE make this token? timingSafeEqual compares in constant time, so the time taken does not leak how many leading
// characters of a guess were right. (It needs two buffers of the same length, hence the length check first.)
export function isValidCsrfToken(token: string): boolean {
  const [random, signature, ...rest] = token.split(".");
  if (!random || !signature || rest.length > 0) return false;
  const expected = Buffer.from(csrfSignature(random));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
