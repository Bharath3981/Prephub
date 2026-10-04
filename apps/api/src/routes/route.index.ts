import { Router } from "express";
import { healthRouter } from "./route.health.js";

// Single place where every route file is registered.
export const routes = Router();

routes.use(healthRouter);
