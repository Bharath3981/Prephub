import { Router } from "express";
import type { LoginController } from "../controllers/controller.login.js";

// mounted at /api/auth
export const createLoginRouter = (controller: LoginController): Router => {
  const router = Router();
  router.post("/login", controller.login);
  router.post("/logout", controller.logout);
  return router;
};
