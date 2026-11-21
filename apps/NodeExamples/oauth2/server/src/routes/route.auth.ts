// This router is mounted at /api/auth (see route.index.ts).
import { Router } from "express";
import { env } from "../config/env.js";
import type { ProviderId } from "../config/env.js";
import * as authController from "../controllers/controller.auth.js";
import type { LoginProvider } from "../dtos/dto.auth.js";
import { methodNotAllowed } from "../middlewares/middleware.method-not-allowed.js";
import { requireSession } from "../middlewares/middleware.session.js";

export const authRouter = Router();

// The two addresses of each way to log in, under /api/auth. Our own authorization server keeps the original ones. The
// callback addresses are the ones registered at the provider (OAUTH_REDIRECT_URI, GOOGLE_REDIRECT_URI).
const PATHS: Record<ProviderId, { login: string; callback: string }> = {
  local: { login: "/login", callback: "/callback" },
  google: { login: "/google/login", callback: "/google/callback" },
};

// Only the providers that are set up get routes: without the GOOGLE_ settings there is no /api/auth/google/login (404).
for (const provider of env.providers) {
  const { login, callback } = PATHS[provider.id];

  // GET <login>: start the login at this provider's authorization server
  authRouter.get(login, authController.loginFor(provider));
  // any other method: 405
  authRouter.all(login, methodNotAllowed(["GET"]));

  // GET <callback>: the provider sends the user back here, with a code
  authRouter.get(callback, authController.callbackFor(provider));
  // any other method: 405
  authRouter.all(callback, methodNotAllowed(["GET"]));
}

// GET /api/auth/providers: which ways to log in are set up? (public: the login page shows one button for each)
const loginProviders: LoginProvider[] = env.providers.map((provider) => ({
  id: provider.id,
  label: provider.label,
  loginUrl: `/api/auth${PATHS[provider.id].login}`,
}));
authRouter.get("/providers", authController.providersFor(loginProviders));
// any other method on /api/auth/providers: 405
authRouter.all("/providers", methodNotAllowed(["GET"]));

// GET /api/auth/me: who is logged in? (private)
authRouter.get("/me", requireSession, authController.me);
// any other method on /api/auth/me: 405
authRouter.all("/me", methodNotAllowed(["GET"]));

// POST /api/auth/logout: end the session
authRouter.post("/logout", authController.logout);
// any other method on /api/auth/logout: 405
authRouter.all("/logout", methodNotAllowed(["POST"]));
