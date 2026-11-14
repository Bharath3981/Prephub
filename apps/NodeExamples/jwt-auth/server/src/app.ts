// Builds the Express app and wires the layers together: repos -> services -> controllers -> routes.
// Each layer receives the one below it, so a test can build the same app with a fake repo.
import express from "express";
import type { Express } from "express";
import { createAccountController } from "./controllers/controller.account.js";
import { createLoginController } from "./controllers/controller.login.js";
import { createUserController } from "./controllers/controller.user.js";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";
import { createRequireSession } from "./middlewares/middleware.session.js";
import { pool } from "./repos/repo.client.js";
import { createSessionRepo } from "./repos/repo.session.js";
import { createUserRepo } from "./repos/repo.user.js";
import { createApiRouter } from "./routes/route.index.js";
import { createAccountService } from "./services/service.account.js";
import { createLoginService } from "./services/service.login.js";
import { createUserService } from "./services/service.user.js";

export const createApp = (): Express => {
  // repos: the only code that talks to Postgres
  const userRepo = createUserRepo(pool);
  const sessionRepo = createSessionRepo(pool);

  // services: the business rules
  const loginService = createLoginService({ userRepo, sessionRepo });
  const accountService = createAccountService();
  const userService = createUserService({ userRepo });

  // controllers and middleware: the HTTP side
  const loginController = createLoginController(loginService);
  const accountController = createAccountController(accountService);
  const userController = createUserController(userService);
  const requireSession = createRequireSession(sessionRepo);

  const app = express();
  app.use(express.json()); // reads the JSON body into req.body
  app.use("/api", createApiRouter({ loginController, accountController, userController, requireSession }));
  app.use("/api", notFoundHandler); // an /api path no router handled
  app.use(errorHandler);
  return app;
};
