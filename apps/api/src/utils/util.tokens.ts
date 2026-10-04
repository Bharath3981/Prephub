import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";

export interface AccessTokenPayload {
  /** User id. */
  sub: string;
  /** Session id, so a revoked session can stop its access tokens working. */
  sid: string;
  role: string;
}

/** Short-lived JWT, sent with every request. Readable by anyone, so no secrets inside. */
export const signAccessToken = (payload: AccessTokenPayload): string =>
  jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    algorithm: "HS256",
    expiresIn: `${env.ACCESS_TOKEN_TTL_MINUTES}m`,
    issuer: "prephub",
  });

/** Long random value. It is opaque (not a JWT): the database is the only thing that knows it. */
export const generateRefreshToken = (): string => randomBytes(32).toString("base64url");

/** Fast one-way hash. Fine for long random tokens (see the notes on bcrypt vs SHA-256). */
export const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

const AccessTokenPayloadSchema = z.object({
  sub: z.string(),
  sid: z.string(),
  role: z.string(),
});

/**
 * Checks signature, expiry and issuer, and only accepts HS256. Pinning the algorithm
 * blocks the "alg: none" and algorithm-confusion tricks. Throws jsonwebtoken errors:
 * TokenExpiredError when expired, JsonWebTokenError for anything else wrong.
 */
export const verifyAccessToken = (token: string): AccessTokenPayload =>
  AccessTokenPayloadSchema.parse(
    jwt.verify(token, env.ACCESS_TOKEN_SECRET, { algorithms: ["HS256"], issuer: "prephub" }),
  );
