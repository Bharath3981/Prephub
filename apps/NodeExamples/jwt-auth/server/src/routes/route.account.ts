// This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import * as accountController from "../controllers/controller.account.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const accountRouter = Router();

// POST /api/auth/forgot-password
accountRouter.post("/forgot-password", accountController.forgotPassword);
// any other method on /api/auth/forgot-password: 405
accountRouter.all("/forgot-password", methodNotAllowed(["POST"]));

// POST /api/auth/change-password
accountRouter.post("/change-password", accountController.changePassword);
// any other method on /api/auth/change-password: 405
accountRouter.all("/change-password", methodNotAllowed(["POST"]));
