// The random values of one login, and PKCE (Proof Key for Code Exchange).
//
// PKCE protects the CODE that comes back through the browser's address bar. We make a secret, the code_verifier, and send
// only its SHA-256 hash, the code_challenge, when we start. When we later trade the code for tokens we send the verifier
// itself, and the authorization server checks that it hashes to the challenge. Somebody who steals the code from the
// address bar does not have the verifier, so the code is useless to them.
import { createHash, randomBytes } from "node:crypto";

// 32 random bytes (256 bits) as base64url: 43 characters of letters, digits, - and _. The standard asks for 43 to 128.
export const randomToken = (): string => randomBytes(32).toString("base64url");

export const createCodeVerifier = (): string => randomToken();

// code_challenge = BASE64URL(SHA-256(code_verifier)), the only method we use ("S256")
export const createCodeChallenge = (verifier: string): string => createHash("sha256").update(verifier).digest("base64url");
