// What the two public pages of this server send.

// The discovery document (OpenID Connect Discovery): where everything is, and what this server supports.
// An app reads this one page and configures itself, so nobody has to copy the endpoints by hand.
export interface DiscoveryDocument {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  userinfo_endpoint: string;
  jwks_uri: string;
  response_types_supported: string[];
  grant_types_supported: string[];
  subject_types_supported: string[];
  id_token_signing_alg_values_supported: string[];
  scopes_supported: string[];
  token_endpoint_auth_methods_supported: string[];
  code_challenge_methods_supported: string[];
  prompt_values_supported: string[];
  claims_supported: string[];
}

// The public keys of this server (JWKS = JSON Web Key Set).
export interface JwksResponse {
  keys: Record<string, unknown>[];
}
