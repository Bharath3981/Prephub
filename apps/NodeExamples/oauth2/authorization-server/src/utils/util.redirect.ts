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
