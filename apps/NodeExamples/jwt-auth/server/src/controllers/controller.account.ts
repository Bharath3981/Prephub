import type { NextFunction, Request, Response } from "express";
import type { ChangePasswordRequest, ForgotPasswordRequest } from "../dtos/dto.account.js";
import type { MessageResponse } from "../dtos/dto.common.js";
import * as accountService from "../services/service.account.js";
import { asText } from "../utils/util.input.js";

// POST /api/auth/forgot-password   body: { email }   (dummy)
export async function forgotPassword(
  req: Request<object, MessageResponse, ForgotPasswordRequest>,
  res: Response<MessageResponse>,
  next: NextFunction,
): Promise<void> {
  try {
    await accountService.forgotPassword(asText(req.body?.email));
    res.json({ message: "Dummy forgot password: a reset link would be sent" });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/change-password   body: { currentPassword, newPassword }   (dummy)
export async function changePassword(
  req: Request<object, MessageResponse, ChangePasswordRequest>,
  res: Response<MessageResponse>,
  next: NextFunction,
): Promise<void> {
  try {
    await accountService.changePassword(asText(req.body?.currentPassword), asText(req.body?.newPassword));
    res.json({ message: "Dummy change password: the password would be changed" });
  } catch (error) {
    next(error);
  }
}
