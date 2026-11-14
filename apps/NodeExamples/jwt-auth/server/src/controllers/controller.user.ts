import type { UsersResponse } from "../dtos/dto.user.js";
import { toUserListItem } from "../mappers/mapper.user.js";
import type { UserService } from "../services/service.user.js";
import { asyncHandler } from "../utils/util.async-handler.js";

export const createUserController = (userService: UserService) => ({
  // GET /api/users
  list: asyncHandler<unknown, UsersResponse>(async (_req, res) => {
    const rows = await userService.list();
    res.json({ data: rows.map(toUserListItem) });
  }),
});

export type UserController = ReturnType<typeof createUserController>;
