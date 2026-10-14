import { Router } from "express";
import * as controller from "../controllers/controller.role.management.js";
import {
  CreateRoleRequestSchema,
  DeleteRoleRequestSchema,
  GetRoleRequestSchema,
  ListPermissionsRequestSchema,
  ListRolesRequestSchema,
  UpdateRoleRequestSchema,
} from "../dtos/dto.role.management.js";
import { authorize, authorizeAny, protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const roleManagementRouter = Router();

const roles = "/api/v1/management/roles";
const permissions = "/api/v1/management/permissions";

roleManagementRouter.use(roles, protect);
roleManagementRouter.use(permissions, protect);

// Reading roles is needed by whoever creates users (to pick a role) and by whoever may view roles (role.manage includes role.view).
roleManagementRouter.get(permissions, authorizeAny("user.manage", "role.view"), validate(ListPermissionsRequestSchema), controller.listPermissions);
roleManagementRouter.get(roles, authorizeAny("user.manage", "role.view"), validate(ListRolesRequestSchema), controller.list);
roleManagementRouter.get(`${roles}/:id`, authorizeAny("user.manage", "role.view"), validate(GetRoleRequestSchema), controller.get);

// Changing roles needs `role.manage`.
roleManagementRouter.post(roles, authorize("role.manage"), validate(CreateRoleRequestSchema), controller.create);
roleManagementRouter.patch(`${roles}/:id`, authorize("role.manage"), validate(UpdateRoleRequestSchema), controller.update);
roleManagementRouter.delete(`${roles}/:id`, authorize("role.manage"), validate(DeleteRoleRequestSchema), controller.remove);
