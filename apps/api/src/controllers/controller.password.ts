import type { Response } from "express";
import { UnauthorizedError } from "../errors/error.app.js";
import type { ApiSuccess } from "../dtos/dto.common.js";
import type {
  ChangePasswordRequestSchema,
  ForgotPasswordRequestSchema,
  ForgotPasswordResponse,
  MessageResponse,
  ResetPasswordRequestSchema,
} from "../dtos/dto.password.js";
import * as passwordService from "../services/service.password.js";
import type { ValidatedRequest } from "../types/type.request.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { requestContext } from "../utils/util.request-context.js";

type Reply = Response<ApiSuccess<MessageResponse>>;

export const forgotPassword = asyncHandler(
  async (
    req: ValidatedRequest<typeof ForgotPasswordRequestSchema, ApiSuccess<ForgotPasswordResponse>>,
    res: Response<ApiSuccess<ForgotPasswordResponse>>,
  ) => {
    const resetLink = await passwordService.requestReset(req.body.email, requestContext(req));
    res.setHeader("Cache-Control", "no-store"); // the body can hold a one-use secret link
    res.json({
      success: true,
      data: { message: "If that email has an account, a reset link is on its way.", resetLink },
    });
  },
);

export const resetPassword = asyncHandler(
  async (req: ValidatedRequest<typeof ResetPasswordRequestSchema, ApiSuccess<MessageResponse>>, res: Reply) => {
    await passwordService.resetPassword(req.body.token, req.body.password, requestContext(req));
    res.json({ success: true, data: { message: "Password updated. Please log in again." } });
  },
);

export const changePassword = asyncHandler(
  async (req: ValidatedRequest<typeof ChangePasswordRequestSchema, ApiSuccess<MessageResponse>>, res: Reply) => {
    if (!req.auth) throw new UnauthorizedError();
    await passwordService.changePassword(req.auth, req.body, requestContext(req));
    res.json({ success: true, data: { message: "Password changed. Your other sessions were ended." } });
  },
);
