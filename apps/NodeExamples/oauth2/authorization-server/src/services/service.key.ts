// The signing key of this authorization server.
//
// RS256 = RSA with SHA-256. It is a KEY PAIR:
//   private key   stays in this file's memory and never leaves the server. It SIGNS the tokens we issue.
//   public key    is published at /jwks.json. Anybody can use it to CHECK a signature, but nobody can make one with it.
// So the apps that trust us can verify our tokens without being able to forge them. (The JWT example used HS256, where
// one shared secret does both jobs; that only works when the same server signs and checks.)
//
// For this example a new pair is made every time the server starts, so nothing secret is stored in a file.
// The price: tokens issued before a restart can no longer be verified. A real server keeps its key in a vault.
import { calculateJwkThumbprint, exportJWK, generateKeyPair } from "jose";
import type { JWK } from "jose";

export const ALGORITHM = "RS256";

const { privateKey, publicKey } = await generateKeyPair(ALGORITHM, { modulusLength: 2048 });

const publicJwk = await exportJWK(publicKey);

// The key id: a fingerprint of the public key. Every token we sign carries it in its header (`kid`), so an app that
// holds several keys knows which one to check with, and a key can be replaced without breaking anybody.
export const keyId = await calculateJwkThumbprint(publicJwk);

// Used by the code that signs tokens.
export const signingKey = privateKey;

// Used by the code that checks tokens THIS server made (for example at /userinfo). Everybody else gets it from /jwks.json.
export const verificationKey = publicKey;

// What we publish: the PUBLIC key only, described as a JWK (a JSON form of a key).
export const getPublicJwk = (): JWK => ({ ...publicJwk, kid: keyId, alg: ALGORITHM, use: "sig" });
