// Puts every router under /api. app.ts mounts this one router at /api.
import { Router } from "express";
import { accountRouter } from "./route.account.js";
import { loginRouter } from "./route.login.js";
import { registerRouter } from "./route.register.js";
import { userRouter } from "./route.user.js";

export const apiRouter = Router();

// /api/auth/login, /api/auth/logout
apiRouter.use("/auth", loginRouter);
// /api/auth/register
apiRouter.use("/auth", registerRouter);
// /api/auth/forgot-password, /api/auth/change-password
apiRouter.use("/auth", accountRouter);
// /api/users
apiRouter.use("/users", userRouter);
