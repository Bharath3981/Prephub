// The cookies of this app. They are set by controllers, because a cookie is part of the HTTP answer.
import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";

// Plain http is fine on a developer machine; the cookie is marked Secure when our own address is https.
const secure = env.oauth.redirectUri.startsWith("https://");

// ---- the "login in progress" cookie ----
// Set when the user presses "Log in", read once when the authorization server sends them back, then deleted. It holds only a
// random id: state, nonce and the PKCE verifier stay on the server (see repo.login-attempt.ts).
//
// httpOnly   JavaScript on the page cannot read it.
// sameSite   "lax", NOT "strict": the user comes back from ANOTHER site (the authorization server), and the browser sends a
//            Lax cookie on that kind of navigation (a top-level GET) but never a Strict one, so Strict would break the login.
// path       only the callback address ever needs it, so it is sent nowhere else.
export const LOGIN_COOKIE = "oauth_login";
const LOGIN_COOKIE_PATH = new URL(env.oauth.redirectUri).pathname;

const loginCookieOptions: CookieOptions = { httpOnly: true, secure, sameSite: "lax", path: LOGIN_COOKIE_PATH };

export function setLoginCookie(res: Response, attemptId: string): void {
  res.cookie(LOGIN_COOKIE, attemptId, { ...loginCookieOptions, maxAge: 10 * 60 * 1000 }); // as long as the attempt itself lives
}

export function clearLoginCookie(res: Response): void {
  res.clearCookie(LOGIN_COOKIE, loginCookieOptions);
}
