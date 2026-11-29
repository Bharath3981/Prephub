import {
  AuthProvidersResponseSchema,
  GoogleCallbackRequestSchema,
  GoogleStartRequestSchema,
} from "../dtos/dto.google-auth.js";
import { commonErrors, errorResponse, okResponse, registry, validationErrors } from "./openapi.registry.js";

const redirect = (description: string) => ({
  description,
  headers: { Location: { description: "Where the browser goes next", schema: { type: "string" as const } } },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/providers",
  tags: ["Auth"],
  summary: "Which extra login methods are available",
  responses: { 200: okResponse("Available providers", AuthProvidersResponseSchema), ...commonErrors },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/google",
  tags: ["Auth"],
  summary: "Log in with Google: start",
  description:
    "Open it as a page, not with fetch. OAuth 2.0 authorization code flow with PKCE and OpenID Connect: saves " +
    "`state`, `nonce` and the PKCE verifier in a signed 10 minute cookie and redirects to Google.",
  request: { query: GoogleStartRequestSchema.shape.query },
  responses: {
    302: redirect("To Google's sign-in page"),
    404: errorResponse("Google login is not set up"),
    ...validationErrors,
    ...commonErrors,
  },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/google/callback",
  tags: ["Auth"],
  summary: "Log in with Google: return from Google",
  description:
    "Called by Google's redirect. Checks `state`, trades the code for an ID token and verifies it. An unknown Gmail " +
    "or Workspace address gets a new `MEMBER` account (read-only content access); a disabled account is refused. On success sets the same two cookies as password login and redirects " +
    "to the requested page; otherwise redirects to `/login?error=google_failed|google_cancelled|google_not_allowed`.",
  request: { query: GoogleCallbackRequestSchema.shape.query },
  responses: {
    302: redirect("To the web app: the requested page, or the login page with an error"),
    404: errorResponse("Google login is not set up"),
    ...validationErrors,
    ...commonErrors,
  },
});
