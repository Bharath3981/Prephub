import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { ApiErrorSchema, successEnvelope } from "../dtos/dto.common.js";

// Adds `.openapi()` to every Zod schema (it patches Zod once, globally).
extendZodWithOpenApi(z);

/** Every endpoint is registered here; the OpenAPI document is generated from it. */
export const registry = new OpenAPIRegistry();

/**
 * The three API groups shown in Swagger UI.
 * - Public: Delivery API, read-only published content, no login
 * - Auth: login, refresh, logout, current user
 * - Admin: Management API, needs a role with the right permission
 */
export const tags = [
  { name: "Public", description: "Delivery API: read-only published content. No login needed." },
  { name: "Auth", description: "Login, token refresh, logout, current user." },
  { name: "Admin", description: "Management API: create/edit content, users, roles, settings, audit log." },
  { name: "System", description: "Health checks." },
  { name: "Examples", description: "Real-time examples (race conditions). Development only: not mounted in production." },
] as const;

registry.registerComponent("securitySchemes", "cookieAuth", {
  type: "apiKey",
  in: "cookie",
  name: "access_token",
  description: "JWT access token, set as an httpOnly cookie by POST /api/v1/auth/login.",
});

registry.registerComponent("securitySchemes", "refreshCookie", {
  type: "apiKey",
  in: "cookie",
  name: "refresh_token",
  description: "Opaque refresh token cookie; the browser only sends it to /api/v1/auth/*.",
});

/** A JSON success response whose `data` has the given schema. */
export const okResponse = <T extends z.ZodTypeAny>(description: string, data: T) => ({
  description,
  content: { "application/json": { schema: successEnvelope(data) } },
});

export const errorResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: ApiErrorSchema } },
});

/** Error responses shared by every endpoint; spread into `responses`. */
export const commonErrors = {
  500: errorResponse("Unexpected server error"),
};

/** Extra errors for endpoints that need a logged-in user. */
export const authErrors = {
  401: errorResponse("Not logged in, or the token expired"),
  403: errorResponse("Logged in, but missing the required permission"),
};

/** Extra errors for endpoints that validate input. */
export const validationErrors = {
  400: errorResponse("Malformed request (e.g. invalid JSON)"),
  422: errorResponse("Validation failed; see error.details"),
};
