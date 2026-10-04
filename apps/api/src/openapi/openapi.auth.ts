import {
  LoginRequestSchema,
  LoginResponseSchema,
  LogoutResponseSchema,
  MeResponseSchema,
  RevokeSessionRequestSchema,
  SessionListResponseSchema,
} from "../dtos/dto.auth.js";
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
  path: "/api/v1/auth/login",
  tags: ["Auth"],
  summary: "Log in",
  description:
    "Checks the email and password. On success it sets two httpOnly cookies: " +
    "`access_token` (JWT, 15 minutes) and `refresh_token` (7 days, only sent to /api/v1/auth). " +
    "After 5 wrong passwords the account is locked for 15 minutes.",
  request: {
    body: { content: { "application/json": { schema: LoginRequestSchema.shape.body } } },
  },
  responses: {
    200: {
      ...okResponse("Logged in; cookies are set", LoginResponseSchema),
      headers: {
        "Set-Cookie": {
          description: "access_token and refresh_token (httpOnly, SameSite=Lax)",
          schema: { type: "string" },
        },
      },
    },
    401: errorResponse("Invalid email or password (the same message for every cause)"),
    429: errorResponse("Account temporarily locked after repeated failures"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/me",
  tags: ["Auth"],
  summary: "Current user",
  description:
    "Returns the logged-in user and their permissions. A 401 with code `TOKEN_EXPIRED` means " +
    "the access token expired and the client should call the refresh endpoint.",
  security: [{ cookieAuth: [] }],
  responses: {
    200: okResponse("The current user", MeResponseSchema),
    401: authErrors[401],
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/refresh",
  tags: ["Auth"],
  summary: "Refresh the session",
  description:
    "No body: the browser attaches the `refresh_token` cookie automatically. Returns new " +
    "cookies (rotation): the old refresh token stops working. Reusing an old token revokes " +
    "the whole session (theft detection), except within a 10 second grace window for " +
    "simultaneous requests from several tabs.",
  security: [{ refreshCookie: [] }],
  responses: {
    200: okResponse("New cookies set", MeResponseSchema),
    401: errorResponse("Missing, invalid, expired or reused refresh token"),
    ...commonErrors,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/logout",
  tags: ["Auth"],
  summary: "Log out",
  description:
    "Revokes the session behind the refresh cookie on the server and clears both cookies. " +
    "Always returns 200, even if already logged out.",
  responses: {
    200: okResponse("Logged out", LogoutResponseSchema),
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/sessions",
  tags: ["Auth"],
  summary: "List my active sessions",
  security: [{ cookieAuth: [] }],
  responses: {
    200: okResponse("Active sessions; `current` marks this one", SessionListResponseSchema),
    401: authErrors[401],
    ...commonErrors,
  },
});

registry.registerPath({
  method: "delete",
  path: "/api/v1/auth/sessions/{id}",
  tags: ["Auth"],
  summary: "End one of my sessions",
  security: [{ cookieAuth: [] }],
  request: { params: RevokeSessionRequestSchema.shape.params },
  responses: {
    200: okResponse("Session ended", LogoutResponseSchema),
    401: authErrors[401],
    404: errorResponse("Not one of your active sessions"),
    ...validationErrors,
    ...commonErrors,
  },
});
