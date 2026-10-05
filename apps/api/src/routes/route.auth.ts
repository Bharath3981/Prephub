import { Router } from "express";
import { listSessions, login, logout, me, refresh, revokeSession } from "../controllers/controller.auth.js";
import { LoginRequestSchema, RevokeSessionRequestSchema } from "../dtos/dto.auth.js";
import { protect } from "../middlewares/middleware.auth.js";
import { validate } from "../middlewares/middleware.validate.js";

export const authRouter = Router();

authRouter.post("/api/v1/auth/login", validate(LoginRequestSchema), login);
authRouter.get("/api/v1/auth/me", protect, me);
authRouter.post("/api/v1/auth/refresh", refresh);
authRouter.post("/api/v1/auth/logout", logout);
authRouter.get("/api/v1/auth/sessions", protect, listSessions);
authRouter.delete(
  "/api/v1/auth/sessions/:id",
  protect,
  validate(RevokeSessionRequestSchema),
  revokeSession,
);
