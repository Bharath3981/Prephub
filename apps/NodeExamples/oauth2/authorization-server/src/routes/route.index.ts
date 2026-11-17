// Every route file is mounted here. The OAuth endpoints (/authorize, /token, ...) will be added one by one.
import { Router } from "express";
import { authorizeRouter } from "./route.authorize.js";
import { discoveryRouter } from "./route.discovery.js";
import { healthRouter } from "./route.health.js";

export const rootRouter = Router();

rootRouter.use(healthRouter);
rootRouter.use(discoveryRouter);
rootRouter.use(authorizeRouter);
