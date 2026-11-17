import { Router } from "express";
import * as discoveryController from "../controllers/controller.discovery.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";

export const discoveryRouter = Router();

// GET /.well-known/openid-configuration: where everything is
discoveryRouter.get("/.well-known/openid-configuration", discoveryController.configuration);
// any other method on that path: 405
discoveryRouter.all("/.well-known/openid-configuration", methodNotAllowed(["GET"]));

// GET /jwks.json: our public key
discoveryRouter.get("/jwks.json", discoveryController.jwks);
// any other method on /jwks.json: 405
discoveryRouter.all("/jwks.json", methodNotAllowed(["GET"]));
