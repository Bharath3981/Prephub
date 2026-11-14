import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import * as sessionRepo from "../repos/repo.session.js";

// Put it in front of a private route: it lets the request through only if it carries the id of an active session.
// (The id travels in the X-Session-Id header for now; the JWT in an httpOnly cookie will replace it.)
//
// This one is async, so it uses try/catch and next(error), like the controllers.
export async function requireSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessionId = req.get("x-session-id");
    if (!sessionId) {
      throw new UnauthorizedError("Not logged in.");
    }

    const session = await sessionRepo.findActive(sessionId);
    if (!session) {
      throw new UnauthorizedError("Session expired or revoked.");
    }

    await sessionRepo.touch(session.sessionId);
    res.locals.session = session; // the handlers after this one can read who is calling
    next();
  } catch (error) {
    next(error);
  }
}
