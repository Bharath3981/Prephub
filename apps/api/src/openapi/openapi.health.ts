import { HealthResponseSchema } from "../dtos/dto.health.js";
import { commonErrors, okResponse, registry } from "./openapi.registry.js";

registry.registerPath({
  method: "get",
  path: "/health",
  tags: ["System"],
  summary: "Health check",
  description: "Returns ok when the API is running. Used by load balancers and uptime monitors.",
  responses: {
    200: okResponse("The API is running", HealthResponseSchema),
    ...commonErrors,
  },
});
