import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { ForbiddenError } from "../errors/error.app.js";
import { isValidCsrfToken } from "../services/service.token.js";
import { CSRF_COOKIE } from "../utils/util.cookie.js";
import { SAFE_METHODS } from "../utils/util.http.js";

export const CSRF_HEADER = "x-csrf-token";

// Another layer against CSRF (a website that makes a visitor's browser send a request to us). The browser attaches our
// cookies to such a request, but the evil page can neither READ our cookies nor SET our header. So we ask for the same
// secret twice, in two places:
//   - in the CSRF cookie (the browser adds it by itself)
//   - in the X-CSRF-Token header (only our own page's JavaScript can add it: it reads the cookie and copies it)
// and we accept the request only when they are the same AND the token is one we signed. Answers 403.
// Read-only methods are not checked: they change nothing.
//
// Not async, so it can simply `throw`.
export function requireCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const fromCookie: unknown = req.cookies?.[CSRF_COOKIE];
  const fromHeader = req.get(CSRF_HEADER);
  if (typeof fromCookie !== "string" || fromCookie === "" || fromHeader === undefined) {
    throw new ForbiddenError("CSRF token missing.");
  }

  const cookieBytes = Buffer.from(fromCookie);
  const headerBytes = Buffer.from(fromHeader);
  const same = cookieBytes.length === headerBytes.length && timingSafeEqual(cookieBytes, headerBytes);
  if (!same || !isValidCsrfToken(fromCookie)) {
    throw new ForbiddenError("CSRF token invalid.");
  }

  next();
}
