// PKCE (Proof Key for Code Exchange): how /token checks that the app that asks for the tokens is the app that started the login.
//
// At /authorize the app sent code_challenge = BASE64URL(SHA-256(code_verifier)), keeping the code_verifier secret.
// At /token it now sends the code_verifier itself. We hash it and compare. Somebody who stole the CODE from the redirect
// address does not have the verifier, so the code is useless to them.
import { createHash, timingSafeEqual } from "node:crypto";

// The standard: 43 to 128 characters from this set.
const CODE_VERIFIER = /^[A-Za-z0-9\-._~]{43,128}$/;

export const isWellFormedVerifier = (verifier: string): boolean => CODE_VERIFIER.test(verifier);

export function verifyCodeVerifier(verifier: string, codeChallenge: string): boolean {
  const computed = Buffer.from(createHash("sha256").update(verifier).digest("base64url"));
  const expected = Buffer.from(codeChallenge);
  return computed.length === expected.length && timingSafeEqual(computed, expected);
}
