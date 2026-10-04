import express from "express";
import { routes } from "./routes/route.index.js";
import { requestId } from "./middlewares/middleware.request-id.js";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";

// createApp builds the Express app without starting it. Keeping "build" and
// "listen" separate makes the app easy to test.
export const createApp = () => {
  const app = express();

  // Middleware order matters: it runs top to bottom.
  app.use(requestId);
  app.use(express.json());

  app.use(routes);

  // These two must come last: unmatched URLs, then every error.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
