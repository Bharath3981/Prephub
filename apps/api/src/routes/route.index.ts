import { Router } from "express";
import { healthRouter } from "./route.health.js";
import { authRouter } from "./route.auth.js";
import { passwordRouter } from "./route.password.js";
import { categoryManagementRouter } from "./route.category.management.js";
import { sectionManagementRouter } from "./route.section.management.js";

// Single place where every route file is registered.
export const routes = Router();

routes.use(healthRouter);
routes.use(authRouter);
routes.use(passwordRouter);
routes.use(categoryManagementRouter);
routes.use(sectionManagementRouter);
