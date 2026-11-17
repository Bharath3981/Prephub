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


// ---- the session cookie ----
// Proves "this browser has logged in". It holds only a random id; the person it belongs to is looked up in the database.
//
// httpOnly   JavaScript on the page cannot read it, so a script injected into the page cannot steal the login.
// sameSite   "strict": the browser never sends it with a request that starts on another site. (The login itself does not
//            need it: it is only SET on the way back from the authorization server, and used by the app's own calls later.)
// "__Host-"  when Secure: the browser then insists on Secure, Path=/ and no Domain, so no other site and no sub-domain can
//            overwrite it. (The prefix needs Secure, so it is only used when the app runs on https.)
export const SESSION_COOKIE = secure ? "__Host-oauth_session" : "oauth_session";

const sessionCookieOptions: CookieOptions = { httpOnly: true, secure, sameSite: "strict", path: "/" };

export function setSessionCookie(res: Response, sessionId: string): void {
  res.cookie(SESSION_COOKIE, sessionId, { ...sessionCookieOptions, maxAge: 8 * 60 * 60 * 1000 }); // as long as the session lives
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
}
