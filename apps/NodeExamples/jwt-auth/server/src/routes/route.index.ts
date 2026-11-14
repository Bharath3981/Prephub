// Registers every router under /api, in one place.
import { Router } from "express";
import type { RequestHandler } from "express";
import type { AccountController } from "../controllers/controller.account.js";
import type { LoginController } from "../controllers/controller.login.js";
import type { UserController } from "../controllers/controller.user.js";
import { createAccountRouter } from "./route.account.js";
import { createLoginRouter } from "./route.login.js";
import { createUserRouter } from "./route.user.js";

export interface ApiDependencies {
  loginController: LoginController;
  accountController: AccountController;
  userController: UserController;
  requireSession: RequestHandler;
}

export const createApiRouter = ({ loginController, accountController, userController, requireSession }: ApiDependencies): Router => {
  const router = Router();
  router.use("/auth", createLoginRouter(loginController)); // POST /api/auth/login, /api/auth/logout
  router.use("/auth", createAccountRouter(accountController)); // POST /api/auth/forgot-password, /api/auth/change-password
  router.use("/users", createUserRouter(userController, requireSession)); // GET /api/users
  return router;
};
