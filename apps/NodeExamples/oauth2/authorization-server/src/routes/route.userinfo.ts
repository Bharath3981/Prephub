import { Router } from "express";
import * as userinfoController from "../controllers/controller.userinfo.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const userinfoRouter = Router();

// GET /userinfo: who is the user of this access token? (OpenID Connect says both GET and POST must work.)
userinfoRouter.get("/userinfo", userinfoController.userinfo);
// POST /userinfo: the same, with the token in the Authorization header
userinfoRouter.post("/userinfo", userinfoController.userinfo);
// any other method on /userinfo: 405
userinfoRouter.all("/userinfo", methodNotAllowed(["GET", "POST"]));
