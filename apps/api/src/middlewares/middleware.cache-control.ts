import type { RequestHandler } from "express";

/**
 * HTTP caching for public content.
 * - Guests get content that anyone may cache for a minute (browsers, CDNs), and may keep serving
 *   a stale copy for a few more minutes while it refreshes in the background.
 * - Logged-in readers can see extra categories, so their responses must never be stored in a
 *   shared cache: private, no-store.
 * `Vary: Cookie` tells caches that the response depends on who is asking. Express also adds an
 * ETag, so an unchanged page is answered with 304 Not Modified and no body.
 */
export const publicCache: RequestHandler = (req, res, next) => {
  res.setHeader("Vary", "Cookie");
  res.setHeader(
    "Cache-Control",
    req.auth ? "private, no-store" : "public, max-age=60, stale-while-revalidate=300",
  );
  next();
};
