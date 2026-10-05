import "server-only";

/** Server-side settings. `server-only` makes the build fail if a client component imports this. */
export const env = {
  /** Where the API runs (server to server). */
  API_URL: process.env.API_URL ?? "http://localhost:5001",
  /** Public address of this site. */
  SITE_URL: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};
