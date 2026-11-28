import {
  AuditActionsResponseSchema,
  AuditLogListResponseSchema,
  AuditLogResponseSchema,
  GetAuditLogRequestSchema,
  ListAuditLogsRequestSchema,
} from "../dtos/dto.audit.management.js";
import { JobsResponseSchema } from "../dtos/dto.job.management.js";
import {
  CreateRoleRequestSchema,
  DeleteRoleRequestSchema,
  DeleteRoleResponseSchema,
  GetRoleRequestSchema,
  PermissionListResponseSchema,
  RoleListResponseSchema,
  RoleResponseSchema,
  UpdateRoleRequestSchema,
} from "../dtos/dto.role.management.js";
import {
  PublicSettingsResponseSchema,
  SettingsResponseSchema,
  UpdateSettingsRequestSchema,
} from "../dtos/dto.settings.js";
import {
  CreateUserRequestSchema,
  GetUserRequestSchema,
  ListUsersRequestSchema,
  RevokeUserSessionsResponseSchema,
  SendPasswordResetResponseSchema,
  UpdateUserRequestSchema,
  UserListResponseSchema,
  CreateUserResponseSchema,
  UserResponseSchema,
} from "../dtos/dto.user.management.js";
import { authErrors, commonErrors, errorResponse, okResponse, registry, validationErrors } from "./openapi.registry.js";

const M = "/api/v1/management";
const security = [{ cookieAuth: [] }];
/** The generic 401/403 responses, with a more specific 403 description for rules of this endpoint. */
const authWith = (forbidden: ReturnType<typeof errorResponse>) => ({ ...authErrors, 403: forbidden });
const json = <T>(schema: T) => ({ content: { "application/json": { schema } } });

// ------------------------------------------------------------------------------------ users
const userNotFound = errorResponse("User not found");
const userRules = errorResponse(
  "A safety rule blocked it: acting on yourself, on someone with more permissions than you, or granting permissions you lack (`FORBIDDEN`)",
);

registry.registerPath({
  method: "get", path: `${M}/users`, tags: ["Admin"], summary: "List staff users", security,
  description: "Needs `user.manage`. Paginated; filter by `status`, `roleId`, and search email or name.",
  request: { query: ListUsersRequestSchema.shape.query },
  responses: { 200: okResponse("A page of users", UserListResponseSchema), ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "post", path: `${M}/users`, tags: ["Admin"], summary: "Create a staff user (invited by email)", security,
  description:
    "Needs `user.manage`. The account gets a random password nobody knows, and an invitation email with a link " +
    "(valid 72 hours) lets the person choose their own. You can only assign a role whose permissions you hold yourself.",
  request: { body: json(CreateUserRequestSchema.shape.body) },
  responses: { 201: okResponse("Created; `inviteLink` is the same one-use link that is emailed", CreateUserResponseSchema), 409: errorResponse("Email already in use"), ...authWith(userRules), ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/users/{id}`, tags: ["Admin"], summary: "Get one user", security,
  description: "Needs `user.manage`.", request: { params: GetUserRequestSchema.shape.params },
  responses: { 200: okResponse("The user", UserResponseSchema), 404: userNotFound, ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "patch", path: `${M}/users/{id}`, tags: ["Admin"], summary: "Change a user's name or role", security,
  description:
    "Needs `user.manage`. You cannot change your own role, act on someone with more permissions than you, or assign " +
    "a role you could not hold. Takes effect at once: permissions are read on every request.",
  request: { params: UpdateUserRequestSchema.shape.params, body: json(UpdateUserRequestSchema.shape.body) },
  responses: { 200: okResponse("The updated user", UserResponseSchema), 404: userNotFound, 409: errorResponse("Would remove the last active user manager"), ...authWith(userRules), ...validationErrors, ...commonErrors },
});
for (const [action, summary, extra] of [
  ["disable", "Disable a user", " Ends all of their sessions immediately. You cannot disable yourself."],
  ["enable", "Enable a user", " Also clears any login lockout."],
] as const) {
  registry.registerPath({
    method: "post", path: `${M}/users/{id}/${action}`, tags: ["Admin"], summary, security,
    description: "Needs `user.manage`. Idempotent." + extra, request: { params: GetUserRequestSchema.shape.params },
    responses: { 200: okResponse("The user", UserResponseSchema), 404: userNotFound, 409: errorResponse("Would remove the last active user manager"), ...authWith(userRules), ...validationErrors, ...commonErrors },
  });
}
registry.registerPath({
  method: "post", path: `${M}/users/{id}/revoke-sessions`, tags: ["Admin"], summary: "Log a user out everywhere", security,
  description: "Needs `user.manage`. Ends every session of the user (also allowed on yourself).",
  request: { params: GetUserRequestSchema.shape.params },
  responses: { 200: okResponse("How many sessions were ended", RevokeUserSessionsResponseSchema), 404: userNotFound, ...authWith(userRules), ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "post", path: `${M}/users/{id}/send-password-reset`, tags: ["Admin"], summary: "Send a user a password reset link", security,
  description:
    "Needs `user.manage`. Issues a one-use reset link (any older unused link stops working) and emails it. The current " +
    "password keeps working until the link is used; using it ends all of the user's sessions. Not allowed on yourself " +
    "(use change-password) or on someone with more permissions. `resetLink` (the same link that is " +
    "emailed) is returned to the admin to copy; the public forgot-password endpoint never returns a link.",
  request: { params: GetUserRequestSchema.shape.params },
  responses: { 200: okResponse("Link issued", SendPasswordResetResponseSchema), 404: userNotFound, 409: errorResponse("The account is disabled (`USER_DISABLED`)"), ...authWith(userRules), ...validationErrors, ...commonErrors },
});

// ------------------------------------------------------------------------------------ roles
const roleNotFound = errorResponse("Role not found");
const grantRule = errorResponse("You cannot grant permissions you do not hold (`FORBIDDEN`)");

registry.registerPath({
  method: "get", path: `${M}/permissions`, tags: ["Admin"], summary: "List every permission", security,
  description: "Needs `user.manage` or `role.manage`. The list is defined in code; roles are bundles of these.",
  responses: { 200: okResponse("All permissions", PermissionListResponseSchema), ...authErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/roles`, tags: ["Admin"], summary: "List roles", security,
  description: "Needs `user.manage` or `role.manage`. Includes each role's permissions and how many users have it.",
  responses: { 200: okResponse("All roles", RoleListResponseSchema), ...authErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/roles/{id}`, tags: ["Admin"], summary: "Get one role", security,
  description: "Needs `user.manage` or `role.manage`.", request: { params: GetRoleRequestSchema.shape.params },
  responses: { 200: okResponse("The role", RoleResponseSchema), 404: roleNotFound, ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "post", path: `${M}/roles`, tags: ["Admin"], summary: "Create a role", security,
  description: "Needs `role.manage`. Pick permissions you hold yourself. The name is upper-cased (`REVIEWER`).",
  request: { body: json(CreateRoleRequestSchema.shape.body) },
  responses: { 201: okResponse("Created", RoleResponseSchema), 409: errorResponse("A role with this name exists"), ...authWith(grantRule), ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "patch", path: `${M}/roles/{id}`, tags: ["Admin"], summary: "Edit a role's description or permissions", security,
  description:
    "Needs `role.manage`. `permissionKeys` is the complete new list. You can only ADD permissions you hold. Built-in " +
    "roles (ADMIN, EDITOR) can gain permissions but never lose them. Applies to every user with the role immediately.",
  request: { params: UpdateRoleRequestSchema.shape.params, body: json(UpdateRoleRequestSchema.shape.body) },
  responses: { 200: okResponse("The updated role", RoleResponseSchema), 404: roleNotFound, 409: errorResponse("A built-in role cannot lose permissions"), ...authWith(grantRule), ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "delete", path: `${M}/roles/{id}`, tags: ["Admin"], summary: "Delete a role", security,
  description: "Needs `role.manage`. Built-in roles and roles that still have users are refused (409).",
  request: { params: DeleteRoleRequestSchema.shape.params },
  responses: { 200: okResponse("Deleted", DeleteRoleResponseSchema), 404: roleNotFound, 409: errorResponse("Built-in, or still assigned to users"), ...authErrors, ...validationErrors, ...commonErrors },
});

// ------------------------------------------------------------------------------------ audit + jobs
registry.registerPath({
  method: "get", path: `${M}/audit-logs`, tags: ["Admin"], summary: "Browse the audit log (newest first)", security,
  description:
    "Needs `audit.view`. **Cursor pagination**: pass `meta.nextCursor` as `?cursor=` to continue; there is no total " +
    "and no page number. Filters: `action`, `actionPrefix`, `actor` (email), `entityType`, `entityId`, `outcome`, `requestId`, `from`, `to`.",
  request: { query: ListAuditLogsRequestSchema.shape.query },
  responses: { 200: okResponse("A page of events; `meta` has `hasMore` and `nextCursor`", AuditLogListResponseSchema), ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/audit-logs/actions`, tags: ["Admin"], summary: "Every action name that appears in the log", security,
  description: "Needs `audit.view`. With counts; handy for a filter dropdown.",
  responses: { 200: okResponse("Action names", AuditActionsResponseSchema), ...authErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/audit-logs/{id}`, tags: ["Admin"], summary: "One audit event with before/after", security,
  description: "Needs `audit.view`.", request: { params: GetAuditLogRequestSchema.shape.params },
  responses: { 200: okResponse("The event", AuditLogResponseSchema), 404: errorResponse("Event not found"), ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: `${M}/jobs`, tags: ["Admin"], summary: "Background queue health", security,
  description: "Needs `jobs.view`. Counters per job type, last error, and the latest dead letters (no payloads: they contain emails).",
  responses: { 200: okResponse("Queue statistics", JobsResponseSchema), ...authErrors, ...commonErrors },
});

// ------------------------------------------------------------------------------------ settings
registry.registerPath({
  method: "get", path: `${M}/settings`, tags: ["Admin"], summary: "All site settings", security,
  description: "Needs `settings.manage`. Every known setting with its value, its default and whether it is still the default.",
  responses: { 200: okResponse("The settings", SettingsResponseSchema), ...authErrors, ...commonErrors },
});
registry.registerPath({
  method: "patch", path: `${M}/settings`, tags: ["Admin"], summary: "Change settings", security,
  description:
    "Needs `settings.manage`. Send `{ \"values\": { \"site.name\": \"...\" } }`. Each value is checked against the type " +
    "registered for its key; `null` restores the default. All-or-nothing.",
  request: { body: json(UpdateSettingsRequestSchema.shape.body) },
  responses: { 200: okResponse("All settings after the change", SettingsResponseSchema), ...authErrors, ...validationErrors, ...commonErrors },
});
registry.registerPath({
  method: "get", path: "/api/v1/delivery/settings", tags: ["Public"], summary: "Public site settings",
  description: "Site name, tagline, announcement banner and contact address (only settings marked public). Same HTTP caching as the other public endpoints.",
  responses: { 200: okResponse("A map of setting key to value", PublicSettingsResponseSchema), ...commonErrors },
});
