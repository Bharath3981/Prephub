import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import type { JsonObject } from "swagger-ui-express";
import { buildOpenApiDocument } from "../openapi/openapi.index.js";

export const docsRouter = Router();

// Built once at startup from the registered endpoints.
const document = buildOpenApiDocument();

// Raw spec, for tools like Postman or code generators.
docsRouter.get("/api-docs.json", (_req, res) => {
  res.json(document);
});

// Interactive Swagger UI.
docsRouter.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(document as unknown as JsonObject, { customSiteTitle: "PrepHub API docs" }),
);
