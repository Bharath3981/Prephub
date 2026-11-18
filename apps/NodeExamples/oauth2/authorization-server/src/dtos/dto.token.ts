// What /token sends. The field names are fixed by the OAuth standard (snake_case), so they are not renamed.

// The answer to a successful code exchange.
export interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number; // seconds until the access token ends
  refresh_token: string;
  id_token?: string; // only when the `openid` scope was allowed
  scope: string;
}

// The errors /token may answer with (RFC 6749, section 5.2).
export type TokenErrorCode = "invalid_request" | "invalid_client" | "invalid_grant" | "invalid_scope" | "unsupported_grant_type";

export interface TokenError {
  error: TokenErrorCode;
  error_description: string;
}

// What the service decides; the controller turns it into the HTTP answer.
export type TokenResult =
  | { kind: "ok"; response: TokenResponse }
  | { kind: "error"; status: 400 | 401; error: TokenErrorCode; description: string };

// How the app proved who it is: its secret in the Authorization header ("basic") or in the form ("post").
export interface ClientAuth {
  clientId: string;
  clientSecret: string;
}

export interface TokenRequest {
  grantType: string | null;
  code: string | null;
  redirectUri: string | null;
  codeVerifier: string | null;
  refreshToken?: string | null; // grant_type=refresh_token
  scope?: string | null; // grant_type=refresh_token: optional, may only be smaller than the original
  clientAuth: ClientAuth | null;
}
