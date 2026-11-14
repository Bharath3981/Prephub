import type { ChangePasswordRequest, ForgotPasswordRequest } from "../dtos/dto.account.js";
import type { MessageResponse } from "../dtos/dto.common.js";
import type { AccountService } from "../services/service.account.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { asText } from "../utils/util.input.js";

export const createAccountController = (accountService: AccountService) => ({
  // POST /api/auth/forgot-password   body: { email }   (dummy)
  forgotPassword: asyncHandler<ForgotPasswordRequest, MessageResponse>(async (req, res) => {
    await accountService.forgotPassword(asText(req.body?.email));
    res.json({ message: "Dummy forgot password: a reset link would be sent" });
  }),

  // POST /api/auth/change-password   body: { currentPassword, newPassword }   (dummy)
  changePassword: asyncHandler<ChangePasswordRequest, MessageResponse>(async (req, res) => {
    await accountService.changePassword(asText(req.body?.currentPassword), asText(req.body?.newPassword));
    res.json({ message: "Dummy change password: the password would be changed" });
  }),
});

export type AccountController = ReturnType<typeof createAccountController>;
