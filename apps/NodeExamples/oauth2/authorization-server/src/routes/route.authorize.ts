import { Router } from "express";
import * as authorizeController from "../controllers/controller.authorize.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const authorizeRouter = Router();

// GET /authorize: an app sends the user here to log in
authorizeRouter.get("/authorize", authorizeController.authorize);
// any other method on /authorize: 405
authorizeRouter.all("/authorize", methodNotAllowed(["GET"]));
