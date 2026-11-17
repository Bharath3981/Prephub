// Builds the address that sends the user back to the app with an error. OAuth names the errors:
// invalid_request, invalid_scope, unsupported_response_type, access_denied, ...
// The app's own `state` goes back unchanged, so the app can check the answer belongs to its request.
export function buildErrorRedirect(redirectUri: string, error: string, description: string, state: string | null): string {
  const url = new URL(redirectUri);
  url.searchParams.set("error", error);
  url.searchParams.set("error_description", description);
  if (state) url.searchParams.set("state", state);
  return url.toString();
}

// Builds the address that sends the user back to the app WITH the code.
//   code   the one-time ticket the app will trade for tokens
//   state  the app's own random value, unchanged, so the app can check the answer belongs to its request
//   iss    which server this answer comes from (RFC 9207). An app that talks to several providers can check it, which
//          stops a "mix-up" attack where the code of one provider is sent to another.
export function buildCodeRedirect(redirectUri: string, code: string, state: string, issuer: string): string {
  const url = new URL(redirectUri);
  url.searchParams.set("code", code);
  url.searchParams.set("state", state);
  url.searchParams.set("iss", issuer);
  return url.toString();
}
