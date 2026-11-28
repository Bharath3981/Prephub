import {
  ChangePasswordRequestSchema,
  ForgotPasswordRequestSchema,
  ForgotPasswordResponseSchema,
  MessageResponseSchema,
  ResetPasswordRequestSchema,
} from "../dtos/dto.password.js";
import {
  authErrors,
  commonErrors,
  errorResponse,
  okResponse,
  registry,
  validationErrors,
} from "./openapi.registry.js";

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/forgot-password",
  tags: ["Auth"],
  summary: "Ask for a password reset email",
  description:
    "Always returns the same 200, whether or not the email has an account, so it cannot be " +
    "used to discover accounts. The email is sent by a background job. The link is valid " +
    "for 30 minutes and works once. Exception for local development: with `SHOW_RESET_LINK=true` " +
    "the response also carries `resetLink` for an active account (production refuses to start with it).",
  request: { body: { content: { "application/json": { schema: ForgotPasswordRequestSchema.shape.body } } } },
  responses: { 200: okResponse("Request accepted", ForgotPasswordResponseSchema), ...validationErrors, ...commonErrors },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/reset-password",
  tags: ["Auth"],
  summary: "Set a new password with an emailed token",
  description:
    "Burns the token, sets the password, clears any lockout and ends **all** sessions of the user.",
  request: { body: { content: { "application/json": { schema: ResetPasswordRequestSchema.shape.body } } } },
  responses: {
    ...validationErrors,
    200: okResponse("Password updated", MessageResponseSchema),
    400: errorResponse("Invalid, used or expired token (`INVALID_RESET_TOKEN`), or malformed JSON"),
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/change-password",
  tags: ["Auth"],
  summary: "Change my password",
  description: "Needs the current password. Ends all of the user's other sessions.",
  security: [{ cookieAuth: [] }],
  request: { body: { content: { "application/json": { schema: ChangePasswordRequestSchema.shape.body } } } },
  responses: {
    ...validationErrors,
    200: okResponse("Password changed", MessageResponseSchema),
    400: errorResponse("Current password is incorrect (`INVALID_CURRENT_PASSWORD`), or malformed JSON"),
    401: authErrors[401],
    ...commonErrors,
  },
});
