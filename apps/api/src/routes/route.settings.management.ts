import { Router } from "express";
import * as controller from "../controllers/controller.settings.management.js";
import { GetSettingsRequestSchema, UpdateSettingsRequestSchema } from "../dtos/dto.settings.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const settingsManagementRouter = Router();

const base = "/api/v1/management/settings";

settingsManagementRouter.use(base, protect);
settingsManagementRouter.get(base, authorize("settings.manage"), validate(GetSettingsRequestSchema), controller.get);
settingsManagementRouter.patch(base, authorize("settings.manage"), validate(UpdateSettingsRequestSchema), controller.update);
