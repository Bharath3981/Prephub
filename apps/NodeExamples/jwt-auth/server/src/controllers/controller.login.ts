// A controller reads the request, calls the service, and sends the answer. No business rules, no SQL.
//
// Every controller function has the same shape: try to do the work; if anything throws, call next(error).
// Express does not catch errors from async functions by itself, so next(error) is how an error reaches errorHandler
// (middleware.error.ts), which turns it into the HTTP answer.
import type { NextFunction, Request, Response } from "express";
import type { MessageResponse } from "../dtos/dto.common.js";
import { UnauthorizedError } from "../errors/error.app.js";
import type { LoginRequest, LoginResponse, MeResponse } from "../dtos/dto.login.js";
import { toLoginResponse, toMeResponse } from "../mappers/mapper.login.js";
import type { ActiveSession } from "../repos/repo.session.js";
import * as loginService from "../services/service.login.js";
import * as refreshService from "../services/service.refresh.js";
import { REFRESH_COOKIE, clearAuthCookies, setAuthCookies } from "../utils/util.cookie.js";
import { asText } from "../utils/util.input.js";

// POST /api/auth/login   body: { email, password }
export async function login(req: Request<object, LoginResponse, LoginRequest>, res: Response<LoginResponse>, next: NextFunction): Promise<void> {
  try {
    const result = await loginService.login(asText(req.body?.email), asText(req.body?.password), {
      userAgent: req.get("user-agent") ?? null,
      ipAddress: req.ip ?? null,
    });
    setAuthCookies(res, result); // the tokens travel in httpOnly cookies, never in the JSON body
    res.json(toLoginResponse(result));
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/refresh   (no body: the refresh token is in its cookie, which the browser sends only to /api/auth)
export async function refresh(req: Request, res: Response<MessageResponse>, next: NextFunction): Promise<void> {
  try {
    const presented: unknown = req.cookies?.[REFRESH_COOKIE];
    if (typeof presented !== "string" || presented === "") {
      throw new UnauthorizedError("Not logged in.");
    }
    const tokens = await refreshService.refresh(presented);
    setAuthCookies(res, tokens); // a new access token AND a new refresh token: the old refresh token is used up
    res.json({ message: "Refreshed" });
  } catch (error) {
    clearAuthCookies(res); // whatever went wrong, the cookies we hold are useless: remove them
    next(error);
  }
}

// GET /api/auth/me   (private: requireSession ran first and put the session in res.locals)
export function me(_req: Request, res: Response<MeResponse>): void {
  res.json(toMeResponse(res.locals.session as ActiveSession));
}

// POST /api/auth/logout   (private: the session to end is the one in the cookie, not something the caller names)
export async function logout(_req: Request, res: Response<MessageResponse>, next: NextFunction): Promise<void> {
  try {
    const session = res.locals.session as ActiveSession;
    await loginService.logout(session.sessionId);
    clearAuthCookies(res);
    res.json({ message: "Logged out" });
  } catch (error) {
    next(error);
  }
}
