// Every route file is mounted here, under its own path.
import { Router } from "express";
import { accountRouter } from "./route.account.js";
import { authRouter } from "./route.auth.js";
import { userRouter } from "./route.user.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/account", accountRouter);
