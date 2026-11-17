import express, { Router } from "express";
import * as loginController from "../controllers/controller.login.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const loginRouter = Router();

// The login form is sent as "application/x-www-form-urlencoded". This parser reads it into req.body. `extended: false`
// keeps it plain (no nested objects), and the small limit refuses a huge body before it is read.
const formBody = express.urlencoded({ extended: false, limit: "10kb" });

// POST /login: the user typed an email and a password
loginRouter.post("/login", formBody, loginController.login);
// any other method on /login: 405
loginRouter.all("/login", methodNotAllowed(["POST"]));
