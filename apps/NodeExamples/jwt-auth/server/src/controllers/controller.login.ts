// A controller reads the request, calls the service, and sends the answer. No business rules, no SQL.
//
// Every controller function has the same shape: try to do the work; if anything throws, call next(error).
// Express does not catch errors from async functions by itself, so next(error) is how an error reaches errorHandler
// (middleware.error.ts), which turns it into the HTTP answer.
import type { NextFunction, Request, Response } from "express";
import type { MessageResponse } from "../dtos/dto.common.js";
import type { LoginRequest, LoginResponse, LogoutRequest } from "../dtos/dto.login.js";
import { toLoginResponse } from "../mappers/mapper.login.js";
import * as loginService from "../services/service.login.js";
import { clearAuthCookies, setAuthCookies } from "../utils/util.cookie.js";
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

// POST /api/auth/logout   body: { sessionId }
export async function logout(req: Request<object, MessageResponse, LogoutRequest>, res: Response<MessageResponse>, next: NextFunction): Promise<void> {
  try {
    await loginService.logout(asText(req.body?.sessionId));
    clearAuthCookies(res);
    res.json({ message: "Logged out" });
  } catch (error) {
    next(error);
  }
}
