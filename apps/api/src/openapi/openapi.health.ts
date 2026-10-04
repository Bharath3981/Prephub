import { HealthResponseSchema, ReadinessResponseSchema } from "../dtos/dto.health.js";
import { commonErrors, errorResponse, okResponse, registry } from "./openapi.registry.js";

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

registry.registerPath({
  method: "get",
  path: "/health/ready",
  tags: ["System"],
  summary: "Readiness check",
  description:
    "Returns ready only when the database answers. A load balancer uses this to decide " +
    "whether to send traffic to this instance.",
  responses: {
    200: okResponse("The API and database are ready", ReadinessResponseSchema),
    503: errorResponse("The database is not reachable"),
    ...commonErrors,
  },
});
