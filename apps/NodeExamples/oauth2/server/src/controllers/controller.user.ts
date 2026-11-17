// A controller reads the request, calls the service, and sends the answer. No business rules, no storage.
//
// Every controller function has the same shape: try to do the work; if anything throws, call next(error).
// Express does not catch errors from async functions by itself, so next(error) is how an error reaches errorHandler.
import type { NextFunction, Request, Response } from "express";
import type { UsersResponse } from "../dtos/dto.user.js";
import { toUserListItem } from "../mappers/mapper.user.js";
import * as userService from "../services/service.user.js";

// GET /api/users
export async function list(_req: Request, res: Response<UsersResponse>, next: NextFunction): Promise<void> {
  try {
    const users = await userService.list();
    res.json({ data: users.map(toUserListItem) });
  } catch (error) {
    next(error);
  }
}
