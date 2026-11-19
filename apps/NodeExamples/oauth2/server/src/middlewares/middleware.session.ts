import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import * as sessionRepo from "../repos/repo.session.js";
import { checkLogin } from "../services/service.session.js";
import { clearSessionCookie, SESSION_COOKIE } from "../utils/util.cookie.js";
import { readText } from "../utils/util.input.js";

// Put it in front of a private route: it lets the request through only if the browser has a session that is still valid.
// Whoever is logged in is then in res.locals.session, for the controller after it.
//
// This one is async, so it uses try/catch and next(error), like the controllers.
export async function requireSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = readText(req.cookies ?? {}, SESSION_COOKIE, 100);
    if (!id) throw new UnauthorizedError("Not logged in.");

    const session = await sessionRepo.findActive(id);
    if (!session) {
      // The cookie names a session that is gone (ended, or past its limit). Remove it, so the browser stops sending it.
      clearSessionCookie(res);
      throw new UnauthorizedError("Your session has ended. Please log in again.");
    }

    // Our session is valid, but is the LOGIN behind it? When the access token has ended, this asks the authorization server.
    if ((await checkLogin(session)) === "ended") {
      clearSessionCookie(res);
      throw new UnauthorizedError("Your session has ended. Please log in again.");
    }

    await sessionRepo.touch(session.idHash);
    res.locals.session = session;
    next();
  } catch (error) {
    next(error);
  }
}
