import type { Response } from "express";
import type { CookieOptions } from "express";
import { env } from "../config/env.js";
import { LOGIN_TRANSACTION_TTL_MINUTES } from "./util.tokens.js";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const LOGIN_COOKIE = "google_login";
const LOGIN_PATH = "/api/v1/auth/google";

const base: CookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read it, so XSS cannot steal it
  secure: env.NODE_ENV === "production", // HTTPS only in production
  sameSite: "lax", // not sent on cross-site POSTs, which blocks most CSRF
};

/** Sets both auth cookies. The refresh cookie is only sent to /api/v1/auth. */
export const setAuthCookies = (
  res: Response,
  tokens: { accessToken: string; refreshToken: string },
) => {
  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...base,
    path: "/",
    maxAge: env.ACCESS_TOKEN_TTL_MINUTES * 60 * 1000,
  });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...base,
    path: "/api/v1/auth",
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie(ACCESS_COOKIE, { ...base, path: "/" });
  res.clearCookie(REFRESH_COOKIE, { ...base, path: "/api/v1/auth" });
};

/** Lives only while the person is at Google. "lax" is needed: the way back is a navigation from Google's site. */
export const setLoginCookie = (res: Response, transaction: string) => {
  res.cookie(LOGIN_COOKIE, transaction, { ...base, path: LOGIN_PATH, maxAge: LOGIN_TRANSACTION_TTL_MINUTES * 60 * 1000 });
};

export const clearLoginCookie = (res: Response) => {
  res.clearCookie(LOGIN_COOKIE, { ...base, path: LOGIN_PATH });
};
