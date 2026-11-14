import type { RequestHandler } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import type { SessionRepo } from "../repos/repo.session.js";
import { asyncHandler } from "../utils/util.async-handler.js";

// Runs before the private routes: lets the request through only if it carries the id of an active session.
// (The id travels in the X-Session-Id header for now; the JWT in an httpOnly cookie will replace it.)
export const createRequireSession = (sessionRepo: SessionRepo): RequestHandler =>
  asyncHandler(async (req, res, next) => {
    const sessionId = req.get("x-session-id");
    if (!sessionId) throw new UnauthorizedError("Not logged in.");

    const session = await sessionRepo.findActive(sessionId);
    if (!session) throw new UnauthorizedError("Session expired or revoked.");

    await sessionRepo.touch(session.sessionId);
    res.locals.session = session; // the handlers after this one can read who is calling
    next();
  });
