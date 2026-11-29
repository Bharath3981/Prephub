import { Router } from "express";
import { callback, providers, start } from "../controllers/controller.google-auth.js";
import { GoogleCallbackRequestSchema, GoogleStartRequestSchema } from "../dtos/dto.google-auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const googleAuthRouter = Router();

googleAuthRouter.get("/api/v1/auth/providers", providers);
googleAuthRouter.get("/api/v1/auth/google", validate(GoogleStartRequestSchema), start);
googleAuthRouter.get("/api/v1/auth/google/callback", validate(GoogleCallbackRequestSchema), callback);
