import { Router } from "express";
import * as controller from "../controllers/controller.entry.management.js";
import * as markdownController from "../controllers/controller.markdown.management.js";
import {
  CreateEntryRequestSchema,
  DeleteEntryRequestSchema,
  GetEntryRequestSchema,
  ListEntriesRequestSchema,
  PublishEntryRequestSchema,
  ReorderEntriesRequestSchema,
  UpdateEntryRequestSchema,
} from "../dtos/dto.entry.management.js";
import { PreviewMarkdownRequestSchema } from "../dtos/dto.markdown.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const entryManagementRouter = Router();

const nested = "/api/v1/management/sections/:sectionId/entries"; // a section's entries
const single = "/api/v1/management/entries"; // one entry, by its own id
const markdown = "/api/v1/management/markdown";

entryManagementRouter.use(nested, protect);
entryManagementRouter.use(single, protect);
entryManagementRouter.use(markdown, protect);

entryManagementRouter.get(nested, authorize("admin.access"), validate(ListEntriesRequestSchema), controller.list);
entryManagementRouter.post(nested, authorize("entry.create"), validate(CreateEntryRequestSchema), controller.create);
entryManagementRouter.post(`${nested}/reorder`, authorize("entry.edit"), validate(ReorderEntriesRequestSchema), controller.reorder);

entryManagementRouter.get(`${single}/:id`, authorize("admin.access"), validate(GetEntryRequestSchema), controller.get);
entryManagementRouter.patch(`${single}/:id`, authorize("entry.edit"), validate(UpdateEntryRequestSchema), controller.update);
entryManagementRouter.delete(`${single}/:id`, authorize("entry.delete"), validate(DeleteEntryRequestSchema), controller.remove);
entryManagementRouter.post(`${single}/:id/publish`, authorize("entry.publish"), validate(PublishEntryRequestSchema), controller.publish);
entryManagementRouter.post(`${single}/:id/unpublish`, authorize("entry.publish"), validate(PublishEntryRequestSchema), controller.unpublish);

entryManagementRouter.post(`${markdown}/preview`, authorize("admin.access"), validate(PreviewMarkdownRequestSchema), markdownController.preview);
