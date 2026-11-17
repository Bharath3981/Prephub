// This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import * as authController from "../controllers/controller.auth.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { requireSession } from "../middlewares/middleware.session.js";

export const authRouter = Router();

// GET /api/auth/login: start the login at the authorization server
authRouter.get("/login", authController.login);
// any other method on /api/auth/login: 405
authRouter.all("/login", methodNotAllowed(["GET"]));

// GET /api/auth/callback: the authorization server sends the user back here, with a code
authRouter.get("/callback", authController.callback);
// any other method on /api/auth/callback: 405
authRouter.all("/callback", methodNotAllowed(["GET"]));

// GET /api/auth/me: who is logged in? (private)
authRouter.get("/me", requireSession, authController.me);
// any other method on /api/auth/me: 405
authRouter.all("/me", methodNotAllowed(["GET"]));

// POST /api/auth/logout: end the session
authRouter.post("/logout", authController.logout);
// any other method on /api/auth/logout: 405
authRouter.all("/logout", methodNotAllowed(["POST"]));
