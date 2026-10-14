import { Router } from "express";
import * as controller from "../controllers/controller.category.management.js";
import {
  CreateCategoryRequestSchema,
  DeleteCategoryRequestSchema,
  GetCategoryRequestSchema,
  ListCategoriesRequestSchema,
  ReorderCategoriesRequestSchema,
  UpdateCategoryRequestSchema,
} from "../dtos/dto.category.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const categoryManagementRouter = Router();

const base = "/api/v1/management/categories";

// Everything here needs a logged-in user; each route adds the permission it requires.
categoryManagementRouter.use(base, protect);

categoryManagementRouter.get(base, authorize("category.view"), validate(ListCategoriesRequestSchema), controller.list);
categoryManagementRouter.post(base, authorize("category.create"), validate(CreateCategoryRequestSchema), controller.create);
// Declared before "/:id" so "reorder" is not read as an id.
categoryManagementRouter.post(`${base}/reorder`, authorize("category.edit"), validate(ReorderCategoriesRequestSchema), controller.reorder);
categoryManagementRouter.get(`${base}/:id`, authorize("category.view"), validate(GetCategoryRequestSchema), controller.get);
categoryManagementRouter.patch(`${base}/:id`, authorize("category.edit"), validate(UpdateCategoryRequestSchema), controller.update);
categoryManagementRouter.delete(`${base}/:id`, authorize("category.delete"), validate(DeleteCategoryRequestSchema), controller.remove);
