import { Router } from "express";
import type { RequestHandler } from "express";
import type { UserController } from "../controllers/controller.user.js";

// mounted at /api/users. Every route here is private: the session check runs first.
export const createUserRouter = (controller: UserController, requireSession: RequestHandler): Router => {
  const router = Router();
  router.use(requireSession);
  router.get("/", controller.list);
  return router;
};
