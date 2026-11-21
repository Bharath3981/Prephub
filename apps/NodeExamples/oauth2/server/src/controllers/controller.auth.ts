import type { NextFunction, Request, Response } from "express";
import * as authService from "../services/service.auth.js";
import { BadGatewayError, LoginFailure } from "../errors/error.app.js";
import type { ProviderConfig } from "../config/env.js";
import type { LoginProvider, MeResponse, ProvidersResponse } from "../dtos/dto.auth.js";
import { toSessionUser } from "../mappers/mapper.user.js";
import type { ActiveSession } from "../repos/repo.session.js";
import { clearLoginCookie, clearSessionCookie, LOGIN_COOKIE, SESSION_COOKIE, setLoginCookie, setSessionCookie } from "../utils/util.cookie.js";
import { readText } from "../utils/util.input.js";

// GET /api/auth/login          (our own authorization server)
// GET /api/auth/google/login   (Google)        optional: ?returnTo=/users   (the page to open after the login)
// The browser is sent to the provider's authorization server (a full page navigation, not a fetch call): the user types their
// password THERE, and this app never sees it. One handler for every provider: the route says which one.
async function login(provider: ProviderConfig, req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { attemptId, redirectUrl } = await authService.startLogin(provider, req.query.returnTo);
    setLoginCookie(res, provider, attemptId);
    res.redirect(302, redirectUrl);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/callback?code=...&state=...&iss=...    (or ?error=access_denied&state=...)   our own authorization server
// GET /api/auth/google/callback?code=...&state=...                                              Google
// The provider sends the browser here after the user has logged in and allowed (or refused).
//
// Whatever happens, the browser is in the middle of a page navigation, so the answer is always a REDIRECT to a page of our app:
// the page the user wanted after a good login, or /login?error=<code> after a failure. The code is one of a few fixed words.
async function callback(provider: ProviderConfig, req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as Record<string, unknown>;
    clearLoginCookie(res, provider); // the login in progress is over, whatever its result

    try {
      const { sessionId, returnTo } = await authService.finishLogin(provider, readText(req.cookies ?? {}, LOGIN_COOKIE, 100), {
        code: readText(query, "code", 200),
        state: readText(query, "state", 512),
        iss: readText(query, "iss", 200),
        error: readText(query, "error", 100),
      });
      setSessionCookie(res, sessionId);
      res.redirect(302, returnTo);
    } catch (error) {
      if (error instanceof LoginFailure || error instanceof BadGatewayError) {
        const code = error instanceof LoginFailure ? error.code : "provider_unavailable";
        console.warn(`Login failed (${code}): ${error.message}`); // the reason stays in the log; the user only gets the code
        res.redirect(302, `/login?error=${code}`);
        return;
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
}

// The handlers of one provider, for the router.
export const loginFor = (provider: ProviderConfig) => (req: Request, res: Response, next: NextFunction) => login(provider, req, res, next);
export const callbackFor = (provider: ProviderConfig) => (req: Request, res: Response, next: NextFunction) => callback(provider, req, res, next);

// GET /api/auth/providers   (public)
// Which ways to log in are set up? The login page asks, and shows one button for each (no Google button when Google is not
// configured). Nothing secret is in it: only the names and the addresses of our own login routes.
export const providersFor =
  (providers: LoginProvider[]) =>
  (_req: Request, res: Response<ProvidersResponse>): void => {
    res.json({ providers });
  };

// GET /api/auth/me   (private: requireSession ran first)
// Who is logged in? The React app asks this when it loads, because the session cookie is httpOnly: the page cannot look at it.
export function me(_req: Request, res: Response<MeResponse>): void {
  const session = res.locals.session as ActiveSession;
  res.json({ user: toSessionUser(session.user) });
}

// POST /api/auth/logout   (no body)
// Ends the session in the database and removes the cookie. It needs no valid session: logging out twice is not an error.
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await authService.logout(readText(req.cookies ?? {}, SESSION_COOKIE, 100));
    clearSessionCookie(res);
    res.json({ message: "Logged out" });
  } catch (error) {
    next(error);
  }
}
