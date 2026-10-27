import { Router } from "express";
import * as controller from "../controllers/controller.example-order.js";
import { ExampleStateRequestSchema, PlaceExampleOrderRequestSchema, ResetExampleRequestSchema } from "../dtos/dto.example-order.js";
import { validate } from "../middlewares/middleware.validate.js";

/**
 * Real-time examples: small demos that need a server. No login: they touch only the two Example* tables, never the content.
 * route.index.ts mounts this router only outside production.
 */
export const exampleOrderRouter = Router();

const base = "/api/v1/real-time-examples";

exampleOrderRouter.get(`${base}/state`, validate(ExampleStateRequestSchema), controller.state);
exampleOrderRouter.post(`${base}/reset`, validate(ResetExampleRequestSchema), controller.reset);
exampleOrderRouter.post(`${base}/orders`, validate(PlaceExampleOrderRequestSchema), controller.place);
