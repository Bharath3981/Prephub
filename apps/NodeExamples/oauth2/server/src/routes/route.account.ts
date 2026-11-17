// This router is mounted at /api/account (see route.index.ts).
import { Router } from "express";
import * as accountController from "../controllers/controller.account.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { requireSession } from "../middlewares/middleware.session.js";

export const accountRouter = Router();

// GET /api/account: private, so requireSession runs first and refuses a request without a valid session
accountRouter.get("/", requireSession, accountController.get);
// any other method on /api/account: 405
accountRouter.all("/", methodNotAllowed(["GET"]));
