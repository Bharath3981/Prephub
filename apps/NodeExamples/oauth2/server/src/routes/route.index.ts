// Every route file is mounted here, under its own path.
import { Router } from "express";
import { accountRouter } from "./route.account.js";
import { userRouter } from "./route.user.js";

export const apiRouter = Router();

apiRouter.use("/users", userRouter);
apiRouter.use("/account", accountRouter);
