import { env } from "../config/env.js";
import {
  ExampleStateResponseSchema,
  PlaceExampleOrderRequestSchema,
  PlaceExampleOrderResponseSchema,
  ResetExampleRequestSchema,
} from "../dtos/dto.example-order.js";
import { commonErrors, errorResponse, okResponse, registry, validationErrors } from "./openapi.registry.js";

// These routes are not mounted in production, so they are not documented there either.
if (env.NODE_ENV !== "production") {
  registry.registerPath({
    method: "post",
    path: "/api/v1/real-time-examples/orders",
    tags: ["Examples"],
    summary: "Place an order for the last item",
    description:
      "Race-condition demo. Send several of these at the same moment for one item in stock. With `strategy: naive` the item can be " +
      "sold several times; `atomic`, `row-lock` and `optimistic` sell it once and answer 409 SOLD_OUT to everyone else. ",
    request: {
      body: { content: { "application/json": { schema: PlaceExampleOrderRequestSchema.shape.body } } },
    },
    responses: {
      201: okResponse("The order was accepted", PlaceExampleOrderResponseSchema),
      409: errorResponse("SOLD_OUT (someone else got it) or TRY_AGAIN (optimistic strategy lost every attempt)"),
      ...validationErrors,
      ...commonErrors,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/v1/real-time-examples/state",
    tags: ["Examples"],
    summary: "Stock and orders of the demo item",
    description: "Shows the stock the database holds and every accepted order. `oversold` is true when there are more orders than units.",
    responses: { 200: okResponse("The current state", ExampleStateResponseSchema), ...commonErrors },
  });

  registry.registerPath({
    method: "post",
    path: "/api/v1/real-time-examples/reset",
    tags: ["Examples"],
    summary: "Reset the demo",
    description: "Saves the setup (`stock`, `strategy`, `buyers`) and removes every order. Every field has a default: 1 unit, naive, 5 buyers.",
    request: { body: { content: { "application/json": { schema: ResetExampleRequestSchema.shape.body } } } },
    responses: { 200: okResponse("The demo after the reset", ExampleStateResponseSchema), ...validationErrors, ...commonErrors },
  });
}
