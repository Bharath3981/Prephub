import { Router } from "express";
import * as controller from "../controllers/controller.user.management.js";
import {
  CreateUserRequestSchema,
  GetUserRequestSchema,
  ListUsersRequestSchema,
  UpdateUserRequestSchema,
  UserActionRequestSchema,
} from "../dtos/dto.user.management.js";
import { authorize, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const userManagementRouter = Router();

const base = "/api/v1/management/users";

userManagementRouter.use(base, protect);

// Every user route needs `user.manage`, including the read-only ones (emails are personal data).
userManagementRouter.get(base, authorize("user.manage"), validate(ListUsersRequestSchema), controller.list);
userManagementRouter.post(base, authorize("user.manage"), validate(CreateUserRequestSchema), controller.create);
userManagementRouter.get(`${base}/:id`, authorize("user.manage"), validate(GetUserRequestSchema), controller.get);
userManagementRouter.patch(`${base}/:id`, authorize("user.manage"), validate(UpdateUserRequestSchema), controller.update);
userManagementRouter.post(`${base}/:id/disable`, authorize("user.manage"), validate(UserActionRequestSchema), controller.disable);
userManagementRouter.post(`${base}/:id/enable`, authorize("user.manage"), validate(UserActionRequestSchema), controller.enable);
userManagementRouter.post(`${base}/:id/revoke-sessions`, authorize("user.manage"), validate(UserActionRequestSchema), controller.revokeSessions);
