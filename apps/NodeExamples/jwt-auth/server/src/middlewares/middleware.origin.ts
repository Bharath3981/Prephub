import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { ForbiddenError } from "../errors/error.app.js";
import { SAFE_METHODS } from "../utils/util.http.js";

// The websites allowed to send changing requests (EXAMPLE_ALLOWED_ORIGINS in .env).
const allowedOrigins = new Set(env.allowedOrigins);

// Where a browser says the request came from (Sec-Fetch-Site). "cross-site" means another website started it.
const ALLOWED_FETCH_SITES: ReadonlySet<string> = new Set(["same-origin", "same-site", "none"]);

// Stops other websites from making a visitor's browser send state-changing requests to us (CSRF, and "login CSRF",
// where an attacker logs the victim into the attacker's own account). Answers 403.
//   - a request that carries an Origin header must come from one of the allowed origins
//   - a request that a browser marks as cross-site is refused
//   - a request with neither header (curl, a server) is not a browser attack, so it passes
// Read-only methods (GET, HEAD, OPTIONS) are not checked: they change nothing.
//
// This one is not async, so it can simply `throw`: Express catches a throw from a normal (synchronous) middleware
// and sends it to errorHandler.
export function checkOrigin(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin"); // "null" (the text) is what a sandboxed page sends: it is not in the list, so it is refused
  if (origin !== undefined && !allowedOrigins.has(origin)) {
    throw new ForbiddenError("Origin not allowed.");
  }

  const fetchSite = req.get("sec-fetch-site");
  if (fetchSite !== undefined && !ALLOWED_FETCH_SITES.has(fetchSite)) {
    throw new ForbiddenError("Cross-site requests are not allowed.");
  }

  next();
}
