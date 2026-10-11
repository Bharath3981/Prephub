/**
 * Category slugs become top-level URLs (/javascript), so they must never collide with real
 * routes of the web app. The service rejects these.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  "admin",
  "api",
  "login",
  "logout",
  "forgot-password",
  "reset-password",
  "search",
  "questions",
  "tags",
  "about",
  "privacy",
  "terms",
  "docs",
  "examples",
  "playground",
  "api-docs",
  "health",
  "static",
  "_next",
]);
