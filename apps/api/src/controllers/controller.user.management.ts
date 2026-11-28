import type { Response } from "express";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  CreateUserRequestSchema,
  CreateUserResponse,
  GetUserRequestSchema,
  ListUsersRequestSchema,
  RevokeUserSessionsResponse,
  SendPasswordResetResponse,
  UpdateUserRequestSchema,
  UserActionRequestSchema,
  UserListResponse,
  UserResponse,
} from "../dtos/dto.user.management.js";
import { toUserManagement } from "../mappers/mapper.user.management.js";
import * as userService from "../services/service.user-admin.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { clearAuthCookies } from "../utils/util.cookies.js";
import { authOf } from "../utils/util.request-auth.js";
import { requestContext } from "../utils/util.request-context.js";

type Reply<T> = Response<ApiSuccess<T>>;

export const list = asyncHandler(
  async (req: ValidatedRequest<typeof ListUsersRequestSchema, ApiSuccess<UserListResponse>>, res: Reply<UserListResponse>) => {
    const { rows, total } = await userService.list(req.query);
    const { page, limit } = req.query;
    res.json({
      success: true,
      data: { users: rows.map(toUserManagement) },
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  },
);

export const get = asyncHandler(
  async (req: ValidatedRequest<typeof GetUserRequestSchema, ApiSuccess<UserResponse>>, res: Reply<UserResponse>) => {
    res.json({ success: true, data: { user: toUserManagement(await userService.get(req.params.id)) } });
  },
);

export const create = asyncHandler(
  async (req: ValidatedRequest<typeof CreateUserRequestSchema, ApiSuccess<CreateUserResponse>>, res: Reply<CreateUserResponse>) => {
    const { user, inviteLink } = await userService.create(req.body, authOf(req), requestContext(req));
    res.setHeader("Cache-Control", "no-store"); // the body holds a one-use secret link
    res.status(201).json({ success: true, data: { user: toUserManagement(user), inviteLink } });
  },
);

export const update = asyncHandler(
  async (req: ValidatedRequest<typeof UpdateUserRequestSchema, ApiSuccess<UserResponse>>, res: Reply<UserResponse>) => {
    const user = await userService.update(req.params.id, req.body, authOf(req), requestContext(req));
    res.json({ success: true, data: { user: toUserManagement(user) } });
  },
);

export const disable = asyncHandler(
  async (req: ValidatedRequest<typeof UserActionRequestSchema, ApiSuccess<UserResponse>>, res: Reply<UserResponse>) => {
    const user = await userService.disable(req.params.id, authOf(req), requestContext(req));
    res.json({ success: true, data: { user: toUserManagement(user) } });
  },
);

export const enable = asyncHandler(
  async (req: ValidatedRequest<typeof UserActionRequestSchema, ApiSuccess<UserResponse>>, res: Reply<UserResponse>) => {
    const user = await userService.enable(req.params.id, authOf(req), requestContext(req));
    res.json({ success: true, data: { user: toUserManagement(user) } });
  },
);

export const revokeSessions = asyncHandler(
  async (
    req: ValidatedRequest<typeof UserActionRequestSchema, ApiSuccess<RevokeUserSessionsResponse>>,
    res: Reply<RevokeUserSessionsResponse>,
  ) => {
    const auth = authOf(req);
    const result = await userService.revokeSessions(req.params.id, auth, requestContext(req));
    if (req.params.id === auth.userId) clearAuthCookies(res); // the caller just logged themselves out
    res.json({ success: true, data: result });
  },
);

export const sendPasswordReset = asyncHandler(
  async (
    req: ValidatedRequest<typeof UserActionRequestSchema, ApiSuccess<SendPasswordResetResponse>>,
    res: Reply<SendPasswordResetResponse>,
  ) => {
    const result = await userService.sendPasswordReset(req.params.id, authOf(req), requestContext(req));
    res.setHeader("Cache-Control", "no-store"); // the body can hold a one-use secret link
    res.json({ success: true, data: result });
  },
);
