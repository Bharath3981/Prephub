import { z } from "zod";

const emptyObject = z.object({}).default({});
const idParams = z.object({ id: z.string().uuid() });
const RoleNameSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z0-9_]{2,29}$/, "3-30 characters: letters, digits and underscores, starting with a letter");
const PermissionKeysSchema = z
  .array(z.string().regex(/^[a-z]+\.[a-z_]+$/))
  .max(50)
  .refine((keys) => new Set(keys).size === keys.length, "permissions must be unique");

export const PermissionSchema = z.object({ key: z.string(), description: z.string().nullable() });
export type PermissionResponse = z.infer<typeof PermissionSchema>;
export const PermissionListResponseSchema = z.object({ permissions: z.array(PermissionSchema) });
export type PermissionListResponse = z.infer<typeof PermissionListResponseSchema>;

export const RoleManagementSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  isSystem: z.boolean().describe("Built-in roles cannot be deleted and can only gain permissions"),
  permissions: z.array(z.string()).describe("Permission keys"),
  userCount: z.number().int(),
  createdAt: z.string().describe("ISO 8601"),
  updatedAt: z.string().describe("ISO 8601"),
});
export type RoleManagementResponse = z.infer<typeof RoleManagementSchema>;
export const RoleResponseSchema = z.object({ role: RoleManagementSchema });
export type RoleResponse = z.infer<typeof RoleResponseSchema>;
export const RoleListResponseSchema = z.object({ roles: z.array(RoleManagementSchema) });
export type RoleListResponse = z.infer<typeof RoleListResponseSchema>;

export const ListPermissionsRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });
export const ListRolesRequestSchema = ListPermissionsRequestSchema;
export const GetRoleRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });
export const DeleteRoleRequestSchema = GetRoleRequestSchema;

export const CreateRoleRequestSchema = z.object({
  body: z
    .object({
      name: RoleNameSchema,
      description: z.string().trim().max(200).nullable().optional(),
      permissionKeys: PermissionKeysSchema.refine((k) => k.length > 0, "a role needs at least one permission"),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type CreateRoleRequest = z.infer<typeof CreateRoleRequestSchema>;

export const UpdateRoleRequestSchema = z.object({
  body: z
    .object({
      description: z.string().trim().max(200).nullable(),
      permissionKeys: PermissionKeysSchema.refine((k) => k.length > 0, "a role needs at least one permission").describe(
        "The complete new list (replaces the old one)",
      ),
    })
    .partial()
    .strict()
    .refine((body) => Object.keys(body).length > 0, "send at least one field to change"),
  params: idParams,
  query: emptyObject,
});
export type UpdateRoleRequest = z.infer<typeof UpdateRoleRequestSchema>;

export const DeleteRoleResponseSchema = z.object({ id: z.string().uuid() });
export type DeleteRoleResponse = z.infer<typeof DeleteRoleResponseSchema>;
