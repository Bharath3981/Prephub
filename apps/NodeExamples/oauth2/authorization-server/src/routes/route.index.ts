// Every route file is mounted here. The OAuth endpoints (/authorize, /token, ...) will be added one by one.
import { Router } from "express";
import { healthRouter } from "./route.health.js";

export const rootRouter = Router();

rootRouter.use(healthRouter);
