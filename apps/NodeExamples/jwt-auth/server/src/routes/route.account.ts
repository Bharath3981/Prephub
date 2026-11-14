import { Router } from "express";
import type { AccountController } from "../controllers/controller.account.js";

// mounted at /api/auth
export const createAccountRouter = (controller: AccountController): Router => {
  const router = Router();
  router.post("/forgot-password", controller.forgotPassword);
  router.post("/change-password", controller.changePassword);
  return router;
};
