import { Router } from "express";
import * as controller from "../controllers/controller.tag.management.js";
import {
  CreateTagRequestSchema,
  DeleteTagRequestSchema,
  GetTagRequestSchema,
  ListTagsRequestSchema,
  MergeTagRequestSchema,
  PruneTagsRequestSchema,
  RenameTagRequestSchema,
} from "../dtos/dto.tag.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const tagManagementRouter = Router();

const base = "/api/v1/management/tags";

tagManagementRouter.use(base, protect);

tagManagementRouter.get(base, authorize("admin.access"), validate(ListTagsRequestSchema), controller.list);
tagManagementRouter.post(base, authorize("tag.manage"), validate(CreateTagRequestSchema), controller.create);
// Fixed words before "/:id", so "prune" is not read as an id.
tagManagementRouter.post(`${base}/prune`, authorize("tag.manage"), validate(PruneTagsRequestSchema), controller.prune);
tagManagementRouter.get(`${base}/:id`, authorize("admin.access"), validate(GetTagRequestSchema), controller.get);
tagManagementRouter.patch(`${base}/:id`, authorize("tag.manage"), validate(RenameTagRequestSchema), controller.rename);
tagManagementRouter.delete(`${base}/:id`, authorize("tag.manage"), validate(DeleteTagRequestSchema), controller.remove);
tagManagementRouter.post(`${base}/:id/merge`, authorize("tag.manage"), validate(MergeTagRequestSchema), controller.merge);
