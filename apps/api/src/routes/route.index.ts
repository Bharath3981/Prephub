import { Router } from "express";
import { healthRouter } from "./route.health.js";
import { debugRouter } from "./route.debug.js";

// Single place where every route file is registered.
export const routes = Router();

routes.use(healthRouter);
routes.use(debugRouter);
