// Builds the two public pages. A service knows nothing about HTTP: it returns plain data.
import { env } from "../config/env.js";
import type { DiscoveryDocument, JwksResponse } from "../dtos/dto.discovery.js";
import { PROMPT_VALUES } from "./service.authorize.js";
import { ALGORITHM, getPublicJwk } from "./service.key.js";

// The endpoints are listed here before they exist: the next steps build them at exactly these paths.
export function getDiscoveryDocument(): DiscoveryDocument {
  return {
    issuer: env.issuer,
    authorization_endpoint: `${env.issuer}/authorize`,
    token_endpoint: `${env.issuer}/token`,
    userinfo_endpoint: `${env.issuer}/userinfo`,
    jwks_uri: `${env.issuer}/jwks.json`,
    response_types_supported: ["code"], // only the authorization code flow
    grant_types_supported: ["authorization_code"], // "refresh_token" is added when /token can exchange one
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: [ALGORITHM],
    scopes_supported: ["openid", "profile", "email"],
    token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
    code_challenge_methods_supported: ["S256"], // PKCE is required, and only the SHA-256 method is accepted
    prompt_values_supported: PROMPT_VALUES,
    claims_supported: ["sub", "iss", "aud", "exp", "iat", "nonce", "name", "email"],
  };
}

export function getJwks(): JwksResponse {
  return { keys: [getPublicJwk()] };
}
