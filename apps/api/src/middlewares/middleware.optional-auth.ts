import type { RequestHandler } from "express";
import * as authService from "../services/service.auth.js";
import { ACCESS_COOKIE } from "../utils/util.cookies.js";
import { asyncHandler } from "../utils/util.async-handler.js";

/**
 * For public endpoints that can show a bit more to logged-in users. A valid token sets
 * req.auth; a missing, expired or invalid one is simply ignored and the reader is a guest.
 * (Contrast with `protect`, which answers 401.)
 */
export const optionalAuth: RequestHandler = asyncHandler(async (req, _res, next) => {
  const token: unknown = req.cookies?.[ACCESS_COOKIE];
  if (typeof token === "string" && token !== "") {
    try {
      req.auth = await authService.authenticate(token);
    } catch {
      // not logged in (or the session ended): carry on as a guest
    }
  }
  next();
});
