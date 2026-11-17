// This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import * as authController from "../controllers/controller.auth.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const authRouter = Router();

// GET /api/auth/login: start the login at the authorization server
authRouter.get("/login", authController.login);
// any other method on /api/auth/login: 405
authRouter.all("/login", methodNotAllowed(["GET"]));
