import express, { Router } from "express";
import * as consentController from "../controllers/controller.consent.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const consentRouter = Router();

const formBody = express.urlencoded({ extended: false, limit: "10kb" });

// POST /consent: the user pressed Allow or Deny
consentRouter.post("/consent", formBody, consentController.consent);
// any other method on /consent: 405
consentRouter.all("/consent", methodNotAllowed(["POST"]));
