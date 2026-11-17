import express, { Router } from "express";
import * as tokenController from "../controllers/controller.token.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const tokenRouter = Router();

// The standard says /token receives "application/x-www-form-urlencoded". Any other content type leaves req.body empty,
// and the request is refused as incomplete. The small limit refuses a huge body before it is read.
const formBody = express.urlencoded({ extended: false, limit: "10kb" });

// POST /token: the app trades its code for tokens
tokenRouter.post("/token", formBody, tokenController.token);
// any other method on /token: 405
tokenRouter.all("/token", methodNotAllowed(["POST"]));
