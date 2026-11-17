// What /authorize receives and what the service decides.

// The query string as the browser sent it. Every value is "text", but Express can also give a list (?a=1&a=2),
// an object (?a[b]=1) or nothing, so the type stays `unknown` until the service has checked it.
export type RawQuery = Record<string, unknown>;

// The three possible answers of the check:
export type AuthorizeResult =
  // we cannot trust the app or its address: show a page, never redirect
  | { kind: "error-page"; message: string }
  // the app and its address are fine, but the request is not: send the user back to the app with an error
  | { kind: "redirect-error"; redirectUrl: string }
  // everything is fine: show the login page
  | { kind: "login"; requestId: string; clientName: string };
