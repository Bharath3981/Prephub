// This router is mounted at /api/account (see route.index.ts).
import { Router } from "express";
import * as accountController from "../controllers/controller.account.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const accountRouter = Router();

// GET /api/account
accountRouter.get("/", accountController.get);
// any other method on /api/account: 405
accountRouter.all("/", methodNotAllowed(["GET"]));
