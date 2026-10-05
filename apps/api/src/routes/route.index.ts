import { Router } from "express";
import { healthRouter } from "./route.health.js";
import { authRouter } from "./route.auth.js";
import { passwordRouter } from "./route.password.js";
import { categoryManagementRouter } from "./route.category.management.js";
import { sectionManagementRouter } from "./route.section.management.js";
import { entryManagementRouter } from "./route.entry.management.js";
import { tagManagementRouter } from "./route.tag.management.js";
import { userManagementRouter } from "./route.user.management.js";
import { roleManagementRouter } from "./route.role.management.js";
import { auditManagementRouter } from "./route.audit.management.js";
import { jobManagementRouter } from "./route.job.management.js";
import { settingsManagementRouter } from "./route.settings.management.js";
import { deliveryRouter } from "./route.delivery.js";

// Single place where every route file is registered.
export const routes = Router();

routes.use(healthRouter);
routes.use(authRouter);
routes.use(passwordRouter);
routes.use(categoryManagementRouter);
routes.use(sectionManagementRouter);
routes.use(entryManagementRouter);
routes.use(tagManagementRouter);
routes.use(userManagementRouter);
routes.use(roleManagementRouter);
routes.use(auditManagementRouter);
routes.use(jobManagementRouter);
routes.use(settingsManagementRouter);
routes.use(deliveryRouter);
