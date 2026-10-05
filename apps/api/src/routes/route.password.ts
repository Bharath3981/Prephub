import { Router } from "express";
import { changePassword, forgotPassword, resetPassword } from "../controllers/controller.password.js";
import {
  ChangePasswordRequestSchema,
  ForgotPasswordRequestSchema,
  ResetPasswordRequestSchema,
} from "../dtos/dto.password.js";
import { protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const passwordRouter = Router();

passwordRouter.post("/api/v1/auth/forgot-password", validate(ForgotPasswordRequestSchema), forgotPassword);
passwordRouter.post("/api/v1/auth/reset-password", validate(ResetPasswordRequestSchema), resetPassword);
passwordRouter.post("/api/v1/auth/change-password", protect, validate(ChangePasswordRequestSchema), changePassword);
