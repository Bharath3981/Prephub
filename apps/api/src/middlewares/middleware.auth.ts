import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import { ForbiddenError, UnauthorizedError } from "../errors/error.app.js";
import type { PermissionKey } from "../config/permissions.js";
import * as auditService from "../services/service.audit.js";
import * as authService from "../services/service.auth.js";
import { ACCESS_COOKIE } from "../utils/util.cookies.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { requestContext } from "../utils/util.request-context.js";

/** Authentication: who are you? Sets req.auth, or fails with 401. */
export const protect: RequestHandler = asyncHandler(async (req, _res, next) => {
  // Already authenticated earlier in the chain (a router-level protect): do not look it up again.
  if (req.auth) {
    next();
    return;
  }
  const token: unknown = req.cookies?.[ACCESS_COOKIE];
  if (typeof token !== "string" || token === "") {
    throw new UnauthorizedError("Authentication required");
  }
  req.auth = await authService.authenticate(token);
  next();
});

/**
 * Authorization: are you allowed to do this? Use after `protect`.
 * It takes permission keys, never role names, and the keys are type-checked against
 * the list in config/permissions.ts, so a typo does not compile.
 */
export const authorize =
  // Generic over the request shape so it fits in a chain with `validate(schema)` and a typed
  // controller (Express wants one shared set of types for all handlers on a route).
  <P = ParamsDictionary, ResBody = unknown, ReqBody = unknown, ReqQuery = ParsedQs>(
    ...required: PermissionKey[]
  ): RequestHandler<P, ResBody, ReqBody, ReqQuery> =>
  asyncHandler(async (req, _res, next) => {
    const auth = req.auth;
    if (!auth) throw new UnauthorizedError("Authentication required");

    const missing = required.filter((permission) => !auth.permissions.includes(permission));
    if (missing.length > 0) {
      await auditService.record({
        action: "auth.forbidden",
        outcome: "FAILURE",
        actor: { id: auth.userId, email: auth.email, role: auth.role },
        after: { method: req.method, path: req.originalUrl, missing },
        context: requestContext(req),
      });
      throw new ForbiddenError();
    }
    next();
  });

/**
 * Like `authorize`, but passes when the user holds AT LEAST ONE of the permissions.
 * Used where two kinds of staff need the same read-only view (for example the role list is needed
 * both by people who manage users and by people who manage roles).
 */
export const authorizeAny =
  <P = ParamsDictionary, ResBody = unknown, ReqBody = unknown, ReqQuery = ParsedQs>(
    ...anyOf: PermissionKey[]
  ): RequestHandler<P, ResBody, ReqBody, ReqQuery> =>
  asyncHandler(async (req, _res, next) => {
    const auth = req.auth;
    if (!auth) throw new UnauthorizedError("Authentication required");

    if (!anyOf.some((permission) => auth.permissions.includes(permission))) {
      await auditService.record({
        action: "auth.forbidden",
        outcome: "FAILURE",
        actor: { id: auth.userId, email: auth.email, role: auth.role },
        after: { method: req.method, path: req.originalUrl, missingAnyOf: anyOf },
        context: requestContext(req),
      });
      throw new ForbiddenError();
    }
    next();
  });
