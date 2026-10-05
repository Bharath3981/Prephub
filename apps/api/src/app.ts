import cookieParser from "cookie-parser";
import express from "express";
import { routes } from "./routes/route.index.js";
import { requestId } from "./middlewares/middleware.request-id.js";
import { httpLogger } from "./middlewares/middleware.http-logger.js";
import { env } from "./config/env.js";
import { docsRouter } from "./routes/route.docs.js";
import { corsPolicy, securityHeaders } from "./middlewares/middleware.security.js";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";

// createApp builds the Express app without starting it. Keeping "build" and
// "listen" separate makes the app easy to test.
export const createApp = () => {
  const app = express();

  // Middleware order matters: it runs top to bottom.
  app.use(requestId); // first, so everything after can use req.id
  app.use(httpLogger);

  // Swagger UI needs inline scripts, which helmet's default CSP blocks, so the docs
  // are mounted before helmet. They are only for developers and can be switched off.
  if (env.DOCS_ENABLED) app.use(docsRouter);

  app.use(securityHeaders);
  app.use(corsPolicy);
  app.use(express.json({ limit: "100kb" })); // reject oversized bodies
  app.use(cookieParser()); // makes req.cookies available

  app.use(routes);

  // These two must come last: unmatched URLs, then every error.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
