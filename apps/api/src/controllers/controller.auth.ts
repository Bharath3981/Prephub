import type { Request, Response } from "express";
import { requestContext } from "../utils/util.request-context.js";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  LoginRequestSchema,
  LoginResponse,
  LogoutResponse,
  MeResponse,
  RefreshResponse,
  RevokeSessionRequestSchema,
  SessionListResponse,
} from "../dtos/dto.auth.js";
import { UnauthorizedError } from "../errors/error.app.js";
import { toAuthUser } from "../mappers/mapper.auth.js";
import * as authService from "../services/service.auth.js";
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from "../utils/util.cookies.js";
import { toSessionResponse } from "../mappers/mapper.session.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import type { ValidatedRequest } from "../types/type.request.js";

export const login = asyncHandler(
  async (
    req: ValidatedRequest<typeof LoginRequestSchema, ApiSuccess<LoginResponse>>,
    res: Response<ApiSuccess<LoginResponse>>,
  ) => {
    const result = await authService.login(req.body, requestContext(req));
    setAuthCookies(res, { accessToken: result.accessToken, refreshToken: result.refreshToken });
    res.json({ success: true, data: { user: toAuthUser(result.user) } });
  },
);

/** The current user, taken from the request that `protect` already authenticated. */
export const me = (req: Request, res: Response<ApiSuccess<MeResponse>>) => {
  const auth = req.auth;
  if (!auth) throw new UnauthorizedError(); // cannot happen behind `protect`; keeps types honest
  res.json({
    success: true,
    data: {
      user: {
        id: auth.userId,
        email: auth.email,
        name: auth.name,
        role: auth.role,
        permissions: [...auth.permissions],
      },
    },
  });
};

/** Reads the refresh cookie the browser attached (only sent to /api/v1/auth). */
const refreshCookie = (req: Request): string | undefined => {
  const token: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof token === "string" && token !== "" ? token : undefined;
};

export const refresh = asyncHandler(
  async (req: Request, res: Response<ApiSuccess<RefreshResponse>>) => {
    const token = refreshCookie(req);
    if (!token) throw new UnauthorizedError("Refresh token missing");
    try {
      const result = await authService.refresh(token, requestContext(req));
      setAuthCookies(res, { accessToken: result.accessToken, refreshToken: result.refreshToken });
      res.json({ success: true, data: { user: toAuthUser(result.user) } });
    } catch (err) {
      clearAuthCookies(res); // a failed refresh means the cookies are useless; remove them
      throw err;
    }
  },
);

export const logout = asyncHandler(
  async (req: Request, res: Response<ApiSuccess<LogoutResponse>>) => {
    await authService.logout(refreshCookie(req), requestContext(req));
    clearAuthCookies(res);
    res.json({ success: true, data: { loggedOut: true } });
  },
);

export const listSessions = asyncHandler(
  async (req: Request, res: Response<ApiSuccess<SessionListResponse>>) => {
    const auth = req.auth;
    if (!auth) throw new UnauthorizedError();
    const sessions = await authService.listSessions(auth.userId);
    res.json({
      success: true,
      data: { sessions: sessions.map((s) => toSessionResponse(s, auth.sessionId)) },
    });
  },
);

export const revokeSession = asyncHandler(
  async (
    req: ValidatedRequest<typeof RevokeSessionRequestSchema, ApiSuccess<LogoutResponse>>,
    res: Response<ApiSuccess<LogoutResponse>>,
  ) => {
    const auth = req.auth;
    if (!auth) throw new UnauthorizedError();
    await authService.revokeOwnSession(auth, req.params.id, requestContext(req));
    if (req.params.id === auth.sessionId) clearAuthCookies(res); // ended our own session
    res.json({ success: true, data: { loggedOut: true } });
  },
);
