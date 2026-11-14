// This router is mounted at /api/auth (see route.index.ts). Registering is public: nobody is logged in yet.
import { Router } from "express";
import * as registerController from "../controllers/controller.register.js";
import { registerSchema } from "../dtos/dto.register.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { validateBody } from "../middlewares/middleware.validate.js";

export const registerRouter = Router();

// POST /api/auth/register: validate the body with registerSchema, then run the controller
registerRouter.post("/register", validateBody(registerSchema), registerController.register);
// any other method on /api/auth/register: 405
registerRouter.all("/register", methodNotAllowed(["POST"]));
