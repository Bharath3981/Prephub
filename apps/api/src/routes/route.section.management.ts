import { Router } from "express";
import * as controller from "../controllers/controller.section.management.js";
import {
  CreateSectionRequestSchema,
  DeleteSectionRequestSchema,
  GetSectionRequestSchema,
  ListSectionsRequestSchema,
  ReorderSectionsRequestSchema,
  UpdateSectionRequestSchema,
} from "../dtos/dto.section.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const sectionManagementRouter = Router();

const nested = "/api/v1/management/categories/:categoryId/sections"; // a category's sections
const single = "/api/v1/management/sections"; // one section, by its own id

sectionManagementRouter.use(nested, protect);
sectionManagementRouter.use(single, protect);

sectionManagementRouter.get(nested, authorize("section.view"), validate(ListSectionsRequestSchema), controller.list);
sectionManagementRouter.post(nested, authorize("section.create"), validate(CreateSectionRequestSchema), controller.create);
sectionManagementRouter.post(`${nested}/reorder`, authorize("section.edit"), validate(ReorderSectionsRequestSchema), controller.reorder);

sectionManagementRouter.get(`${single}/:id`, authorize("section.view"), validate(GetSectionRequestSchema), controller.get);
sectionManagementRouter.patch(`${single}/:id`, authorize("section.edit"), validate(UpdateSectionRequestSchema), controller.update);
sectionManagementRouter.delete(`${single}/:id`, authorize("section.delete"), validate(DeleteSectionRequestSchema), controller.remove);
