// The auth cookies. The access and refresh cookies are httpOnly: JavaScript in the page cannot read them, so a script injected into the page
// (XSS) cannot steal the tokens. The browser sends them back by itself.
//
//   access cookie    the JWT. Short-lived. Sent with every request to /api.
//   csrf cookie      NOT httpOnly: the page must read it and copy it into a header (see middleware.csrf.ts)
//   refresh cookie   the random refresh token. Long-lived, but only sent to /api/auth (login, refresh, logout),
//                    so it travels far less often than the access token.
//
// Cookie name prefixes are enforced by the browser: __Host- means "Secure, Path=/, no Domain" and __Secure- means "Secure".
// They need https (Chrome and Firefox also allow them on localhost), so they are used only when cookies are Secure.
import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";
import { createCsrfToken } from "../services/service.token.js";

const prefix = (name: "__Host-" | "__Secure-"): string => (env.cookie.secure ? name : "");

export const ACCESS_COOKIE = `${prefix("__Host-")}access_token`;
export const REFRESH_COOKIE = `${prefix("__Secure-")}refresh_token`;
export const CSRF_COOKIE = `${prefix("__Host-")}csrf_token`;

const REFRESH_PATH = "/api/auth";

const base: CookieOptions = {
  httpOnly: true, // not readable from JavaScript
  secure: env.cookie.secure, // https only (false only for plain http on your own machine)
  sameSite: "strict", // never sent with a request that starts on another website
};

export function setAuthCookies(res: Response, tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: Date }): void {
  res.cookie(ACCESS_COOKIE, tokens.accessToken, { ...base, path: "/", maxAge: env.jwt.accessTtlSeconds * 1000 });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, { ...base, path: REFRESH_PATH, expires: tokens.refreshExpiresAt });
  // A new CSRF token with every login and every refresh. It lives as long as the refresh token, so it is still there
  // when the access cookie has ended and the client needs to call /refresh. httpOnly is false on purpose: JavaScript reads it.
  res.cookie(CSRF_COOKIE, createCsrfToken(), { ...base, httpOnly: false, path: "/", expires: tokens.refreshExpiresAt });
}

// A cookie is removed by sending it again with the same name and path, already expired.
export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, { ...base, path: "/" });
  res.clearCookie(REFRESH_COOKIE, { ...base, path: REFRESH_PATH });
  res.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: "/" });
}
