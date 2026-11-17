// After the login the user should land on the page they wanted (for example /users). The page name arrives in the address
// of /api/auth/login, so it is INPUT FROM OUTSIDE and must be checked: otherwise "?returnTo=https://evil.example" would make
// our login a signpost to any site (an "open redirect"), and a phishing link could start on our real domain.
//
// Only a path on THIS site is accepted. Anything else becomes the default.
export const DEFAULT_RETURN_TO = "/account";

export function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 200) return DEFAULT_RETURN_TO;
  // one "/" and then not another "/" or "\": "//evil.example" and "/\evil.example" are read by browsers as other sites
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return DEFAULT_RETURN_TO;
  // no control characters, spaces, backslashes or "@": they are used to confuse address parsers
  if (/[\u0000-\u001f\u007f\s\\@]/.test(value)) return DEFAULT_RETURN_TO;
  // the login pages themselves are not a destination (that would be a loop)
  if (value.startsWith("/api/")) return DEFAULT_RETURN_TO;
  return value;
}
