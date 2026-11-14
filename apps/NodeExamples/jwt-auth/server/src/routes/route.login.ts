// Routes only say: this URL and this HTTP method -> these middlewares -> this controller function.
// One line per route, nothing hidden. This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import * as loginController from "../controllers/controller.login.js";
import { loginSchema } from "../dtos/dto.login.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { validateBody } from "../middlewares/middleware.validate.js";

export const loginRouter = Router();

// POST /api/auth/login: validate the body with loginSchema, then run the controller
loginRouter.post("/login", validateBody(loginSchema), loginController.login);
// any other method on /api/auth/login: 405
loginRouter.all("/login", methodNotAllowed(["POST"]));

// POST /api/auth/logout
loginRouter.post("/logout", loginController.logout);
// any other method on /api/auth/logout: 405
loginRouter.all("/logout", methodNotAllowed(["POST"]));
