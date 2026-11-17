import express, { Router } from "express";
import * as registerController from "../controllers/controller.register.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const registerRouter = Router();

// The forms are sent as "application/x-www-form-urlencoded". The small limit refuses a huge body before it is read.
const formBody = express.urlencoded({ extended: false, limit: "10kb" });

// POST /register/start: show the registration page (the "Create an account" button of the sign-in page)
registerRouter.post("/register/start", formBody, registerController.start);
// any other method on /register/start: 405
registerRouter.all("/register/start", methodNotAllowed(["POST"]));

// POST /register: create the account
registerRouter.post("/register", formBody, registerController.submit);
// any other method on /register: 405
registerRouter.all("/register", methodNotAllowed(["POST"]));
