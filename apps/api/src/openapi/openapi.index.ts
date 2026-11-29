import { OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import { env } from "../config/env.js";
import { registry, tags } from "./openapi.registry.js";

// Importing a file registers its endpoints. Add one import per feature as it is built.
import "./openapi.health.js";
import "./openapi.auth.js";
import "./openapi.password.js";
import "./openapi.google-auth.js";
import "./openapi.category.management.js";
import "./openapi.section.management.js";
import "./openapi.entry.management.js";
import "./openapi.tag.management.js";
import "./openapi.delivery.js";
import "./openapi.admin-phase6.js";
import "./openapi.example-order.js";

export const buildOpenApiDocument = () =>
  new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: "3.1.0",
    info: {
      title: "PrepHub API",
      version: "0.1.0",
      description:
        "Interview-prep knowledge hub. **Public** (Delivery) endpoints are read-only; " +
        "**Auth** endpoints manage the session; **Admin** (Management) endpoints change content " +
        "and need a login plus the right permission.",
    },
    servers: [{ url: `http://localhost:${env.PORT}`, description: "Local" }],
    tags: [...tags],
  });
