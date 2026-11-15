import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import * as sessionRepo from "../repos/repo.session.js";
import { verifyAccessToken } from "../services/service.token.js";
import { ACCESS_COOKIE } from "../utils/util.cookie.js";

// Put it in front of a private route: it lets the request through only if it carries a valid access token
// (the JWT in the httpOnly cookie) that belongs to a session that is still active.
//
// This one is async, so it uses try/catch and next(error), like the controllers.
export async function requireSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // 1. the JWT comes in the cookie (cookieParser, in app.ts, filled req.cookies)
    const token: unknown = req.cookies?.[ACCESS_COOKIE];
    if (typeof token !== "string" || token === "") {
      throw new UnauthorizedError("Not logged in.");
    }

    // 2. check the token itself: signature, expiry, issuer, audience. No database needed. Throws a 401 if it is bad.
    const claims = await verifyAccessToken(token);

    // 3. check the session in the database. A valid token is not enough: after logout (or when the user is disabled)
    //    the token is still valid until it expires, but its session is not.
    const session = await sessionRepo.findActive(claims.sessionId);
    if (!session || session.userId !== claims.userId) {
      throw new UnauthorizedError("Session expired or revoked.");
    }

    await sessionRepo.touch(session.sessionId);
    res.locals.session = session; // the handlers after this one can read who is calling
    next();
  } catch (error) {
    next(error);
  }
}
