import type { Request, Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  AuthProvidersResponse,
  GoogleCallbackRequestSchema,
  GoogleStartRequestSchema,
} from "../dtos/dto.google-auth.js";
import * as googleAuthService from "../services/service.google-auth.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { clearLoginCookie, LOGIN_COOKIE, setAuthCookies, setLoginCookie } from "../utils/util.cookies.js";
import { requestContext } from "../utils/util.request-context.js";

export const providers = (_req: Request, res: Response<ApiSuccess<AuthProvidersResponse>>) => {
  res.json({ success: true, data: { google: googleAuthService.isEnabled() } });
};

export const start = asyncHandler(async (req: ValidatedRequest<typeof GoogleStartRequestSchema>, res: Response) => {
  const { url, transaction } = googleAuthService.start(req.query.next);
  setLoginCookie(res, transaction);
  res.setHeader("Cache-Control", "no-store");
  res.redirect(url);
});

export const callback = asyncHandler(async (req: ValidatedRequest<typeof GoogleCallbackRequestSchema>, res: Response) => {
  const transaction: unknown = req.cookies?.[LOGIN_COOKIE];
  clearLoginCookie(res); // one attempt per login, whatever happens next
  res.setHeader("Cache-Control", "no-store");
  try {
    const result = await googleAuthService.complete(
      req.query,
      typeof transaction === "string" ? transaction : undefined,
      requestContext(req),
    );
    setAuthCookies(res, { accessToken: result.accessToken, refreshToken: result.refreshToken });
    res.redirect(result.redirectTo);
  } catch (err) {
    // A catch on purpose: this is a page visit, not an API call, so the person must land on a page, not on JSON.
    res.redirect(googleAuthService.failureUrl(err));
  }
});
