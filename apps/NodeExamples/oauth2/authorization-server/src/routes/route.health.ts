// Routes only say: this URL and this HTTP method -> these middlewares -> this controller function.
// One line per route, nothing hidden.
import { Router } from "express";
import * as healthController from "../controllers/controller.health.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const healthRouter = Router();

// GET /health
healthRouter.get("/health", healthController.check);
// any other method on /health: 405
healthRouter.all("/health", methodNotAllowed(["GET"]));
