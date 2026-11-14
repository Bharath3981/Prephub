import type { NextFunction, Request, Response } from "express";
import type { UsersResponse } from "../dtos/dto.user.js";
import { toUserListItem } from "../mappers/mapper.user.js";
import * as userService from "../services/service.user.js";

// GET /api/users
export async function list(_req: Request, res: Response<UsersResponse>, next: NextFunction): Promise<void> {
  try {
    const rows = await userService.list();
    res.json({ data: rows.map(toUserListItem) });
  } catch (error) {
    next(error);
  }
}
