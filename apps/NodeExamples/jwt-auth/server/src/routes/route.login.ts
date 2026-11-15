// Routes only say: this URL and this HTTP method -> these middlewares -> this controller function.
// One line per route, nothing hidden. This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import * as loginController from "../controllers/controller.login.js";
import { loginSchema } from "../dtos/dto.login.js";
import { requireCsrf } from "../middlewares/middleware.csrf.js";
import { requireSession } from "../middlewares/middleware.session.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { validateBody } from "../middlewares/middleware.validate.js";

export const loginRouter = Router();

// POST /api/auth/login: validate the body with loginSchema, then run the controller
loginRouter.post("/login", validateBody(loginSchema), loginController.login);
// any other method on /api/auth/login: 405
loginRouter.all("/login", methodNotAllowed(["POST"]));

// POST /api/auth/refresh: trade the refresh cookie for a new pair of tokens (no body, no session check: the access token
// is usually the thing that expired). It changes things, so it asks for the CSRF token first.
loginRouter.post("/refresh", requireCsrf, loginController.refresh);
// any other method on /api/auth/refresh: 405
loginRouter.all("/refresh", methodNotAllowed(["POST"]));

// GET /api/auth/me: who is logged in (private)
loginRouter.get("/me", requireSession, loginController.me);
// any other method on /api/auth/me: 405
loginRouter.all("/me", methodNotAllowed(["GET"]));

// POST /api/auth/logout (private: it ends the session of the cookie; CSRF token first, then the session)
loginRouter.post("/logout", requireCsrf, requireSession, loginController.logout);
// any other method on /api/auth/logout: 405
loginRouter.all("/logout", methodNotAllowed(["POST"]));
