// This router is mounted at /api/users (see route.index.ts).
import { Router } from "express";
import * as userController from "../controllers/controller.user.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { requireSession } from "../middlewares/middleware.session.js";

export const userRouter = Router();

// GET /api/users: private, so requireSession runs first and refuses a request without an active session
userRouter.get("/", requireSession, userController.list);
// any other method on /api/users: 405
userRouter.all("/", methodNotAllowed(["GET", "HEAD"]));
