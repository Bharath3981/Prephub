// Routes only say: this URL and this HTTP method -> these middlewares -> this controller function.
// One line per route, nothing hidden. This router is mounted at /api/users (see route.index.ts).
import { Router } from "express";
import * as userController from "../controllers/controller.user.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { requireSession } from "../middlewares/middleware.session.js";

export const userRouter = Router();

// GET /api/users: private, so requireSession runs first and refuses a request without a valid session
userRouter.get("/", requireSession, userController.list);
// any other method on /api/users: 405
userRouter.all("/", methodNotAllowed(["GET"]));
