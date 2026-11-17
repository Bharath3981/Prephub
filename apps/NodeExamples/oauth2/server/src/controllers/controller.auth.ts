import type { NextFunction, Request, Response } from "express";
import * as authService from "../services/service.auth.js";
import { setLoginCookie } from "../utils/util.cookie.js";

// GET /api/auth/login   optional: ?returnTo=/users   (the page to open after the login)
// The browser is sent to the authorization server (a full page navigation, not a fetch call): the user types their
// password THERE, and this app never sees it.
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { attemptId, redirectUrl } = await authService.startLogin(req.query.returnTo);
    setLoginCookie(res, attemptId);
    res.redirect(302, redirectUrl);
  } catch (error) {
    next(error);
  }
}
