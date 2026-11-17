import type { NextFunction, Request, Response } from "express";
import type { AccountResponse } from "../dtos/dto.account.js";
import { toAccountResponse } from "../mappers/mapper.user.js";
import * as accountService from "../services/service.account.js";

// GET /api/account
export async function get(_req: Request, res: Response<AccountResponse>, next: NextFunction): Promise<void> {
  try {
    const account = await accountService.getCurrentAccount();
    res.json(toAccountResponse(account));
  } catch (error) {
    next(error);
  }
}
