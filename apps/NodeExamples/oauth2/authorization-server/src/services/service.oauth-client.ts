// The rules about registered apps. A service knows nothing about HTTP: it takes plain values and answers true or false.
import { createHash, timingSafeEqual } from "node:crypto";
import * as oauthClientRepo from "../repos/repo.oauth-client.js";
import type { OAuthClient } from "../repos/repo.oauth-client.js";

// Is there such an app? null means unknown (or switched off).
export function findClient(clientId: string): Promise<OAuthClient | null> {
  return oauthClientRepo.findByClientId(clientId);
}

// The code may only be sent to an address that was registered, compared character for character.
// NOT "starts with", and not "same host": "http://localhost:5178/api/auth/callback/" or ".../callback?x=1" are different
// strings and are refused. Otherwise an attacker could have the code sent to a page of their own.
export function isRedirectUriAllowed(client: OAuthClient, redirectUri: string): boolean {
  return client.redirectUris.includes(redirectUri);
}

// `scope` is the text from the request: names separated by spaces, e.g. "openid profile email".
// Every requested scope must be registered for this app; an empty request is refused.
export function areScopesAllowed(client: OAuthClient, scope: string): boolean {
  const requested = scope.split(" ").filter(Boolean);
  return requested.length > 0 && requested.every((name) => client.allowedScopes.includes(name));
}

// The app proves who it is at /token with its secret. We only keep a hash, so hash what arrived and compare.
// timingSafeEqual takes the same time however many characters match, so the answer time does not help a guesser.
export function verifyClientSecret(client: OAuthClient, secret: string): boolean {
  const given = createHash("sha256").update(secret).digest();
  const stored = Buffer.from(client.secretHash, "hex");
  return given.length === stored.length && timingSafeEqual(given, stored);
}
