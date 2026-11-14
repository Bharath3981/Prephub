// Small shared pieces that need no secrets. Both src/proxy.ts and the server code import this file.

export const SESSION_COOKIE = "session";
export const SESSION_DAYS = 7;

// The page to go to after login comes from the URL (?next=...), so it is user input. Only a path inside this site is accepted:
// "https://evil.com", "//evil.com" and "/\evil.com" could send the user to another site after logging in (an "open redirect").
export function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/account";
  return next;
}
