import { z } from "zod";
import { PaginationQuerySchema } from "./dto.pagination.js";

const emptyObject = z.object({}).default({});
const idParams = z.object({ id: z.string().uuid() });
const StatusSchema = z.enum(["ACTIVE", "DISABLED"]);

export const UserManagementSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  status: StatusSchema,
  role: z.object({ id: z.string().uuid(), name: z.string() }),
  lastLoginAt: z.string().nullable().describe("ISO 8601"),
  activeSessions: z.number().int().describe("Logins that are still valid"),
  createdAt: z.string().describe("ISO 8601"),
});
export type UserManagementResponse = z.infer<typeof UserManagementSchema>;

export const UserResponseSchema = z.object({ user: UserManagementSchema });
export type UserResponse = z.infer<typeof UserResponseSchema>;
export const CreateUserResponseSchema = z.object({
  user: UserManagementSchema,
  inviteLink: z
    .string()
    .url()
    .describe("One-use link for choosing a password, valid 72 hours. The same link is emailed. Secret: share it privately"),
});
export type CreateUserResponse = z.infer<typeof CreateUserResponseSchema>;
export const UserListResponseSchema = z.object({ users: z.array(UserManagementSchema) });
export type UserListResponse = z.infer<typeof UserListResponseSchema>;

export const ListUsersRequestSchema = z.object({
  body: emptyObject,
  params: emptyObject,
  query: PaginationQuerySchema.extend({
    status: StatusSchema.optional(),
    roleId: z.string().uuid().optional(),
    search: z.string().trim().min(1).max(100).optional().describe("Matches email or name"),
  }),
});
export type ListUsersRequest = z.infer<typeof ListUsersRequestSchema>;

export const GetUserRequestSchema = z.object({ body: emptyObject, params: idParams, query: emptyObject });
export const UserActionRequestSchema = GetUserRequestSchema;

export const CreateUserRequestSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      name: z.string().trim().min(1).max(80),
      roleId: z.string().uuid(),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;

export const UpdateUserRequestSchema = z.object({
  body: z
    .object({ name: z.string().trim().min(1).max(80), roleId: z.string().uuid() })
    .partial()
    .strict()
    .refine((body) => Object.keys(body).length > 0, "send at least one field to change"),
  params: idParams,
  query: emptyObject,
});
export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>;

export const SendPasswordResetResponseSchema = z.object({
  resetLink: z
    .string()
    .url()
    .describe("One-use link for choosing a new password. The same link is emailed. Secret: share it privately"),
  expiresInMinutes: z.number().int().describe("How long the link stays valid"),
});
export type SendPasswordResetResponse = z.infer<typeof SendPasswordResetResponseSchema>;

export const RevokeUserSessionsResponseSchema = z.object({ revoked: z.number().int() });
export type RevokeUserSessionsResponse = z.infer<typeof RevokeUserSessionsResponseSchema>;
