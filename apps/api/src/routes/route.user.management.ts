import { Router } from "express";
import * as controller from "../controllers/controller.user.management.js";
import {
  CreateUserRequestSchema,
  GetUserRequestSchema,
  ListUsersRequestSchema,
  UpdateUserRequestSchema,
  UserActionRequestSchema,
} from "../dtos/dto.user.management.js";
import { authorize, authorizeAny, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const userManagementRouter = Router();

const base = "/api/v1/management/users";

userManagementRouter.use(base, protect);

// Reading the list needs `user.view` or `user.manage` (emails are personal data); every change needs `user.manage`.
userManagementRouter.get(base, authorizeAny("user.manage", "user.view"), validate(ListUsersRequestSchema), controller.list);
userManagementRouter.post(base, authorize("user.manage"), validate(CreateUserRequestSchema), controller.create);
userManagementRouter.get(`${base}/:id`, authorizeAny("user.manage", "user.view"), validate(GetUserRequestSchema), controller.get);
userManagementRouter.patch(`${base}/:id`, authorize("user.manage"), validate(UpdateUserRequestSchema), controller.update);
userManagementRouter.post(`${base}/:id/disable`, authorize("user.manage"), validate(UserActionRequestSchema), controller.disable);
userManagementRouter.post(`${base}/:id/enable`, authorize("user.manage"), validate(UserActionRequestSchema), controller.enable);
userManagementRouter.post(`${base}/:id/revoke-sessions`, authorize("user.manage"), validate(UserActionRequestSchema), controller.revokeSessions);
userManagementRouter.post(`${base}/:id/send-password-reset`, authorize("user.manage"), validate(UserActionRequestSchema), controller.sendPasswordReset);
