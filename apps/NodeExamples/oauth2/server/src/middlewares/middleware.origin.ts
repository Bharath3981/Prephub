import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { ForbiddenError } from "../errors/error.app.js";

// The only website that may send changing requests to this API: our own React app.
const allowedOrigin = new URL(env.oauth.redirectUri).origin;

const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

// Where a browser says the request came from (Sec-Fetch-Site). "cross-site" means another website started it.
const ALLOWED_FETCH_SITES: ReadonlySet<string> = new Set(["same-origin", "same-site", "none"]);

// Stops other websites from making a visitor's browser send a changing request here (CSRF). Answers 403.
// The session cookie is already SameSite=Strict, so the browser does not even send it with such a request; this is a second
// wall that does not depend on that. A request with neither header (curl, a server) is not a browser attack, so it passes.
// Read-only methods are not checked: they change nothing.
export function checkOrigin(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");
  if (origin !== undefined && origin !== allowedOrigin) {
    throw new ForbiddenError("Origin not allowed.");
  }

  const fetchSite = req.get("sec-fetch-site");
  if (fetchSite !== undefined && !ALLOWED_FETCH_SITES.has(fetchSite)) {
    throw new ForbiddenError("Cross-site requests are not allowed.");
  }

  next();
}
