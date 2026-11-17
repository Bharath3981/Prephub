// Every route file is mounted here. The OAuth endpoints (/authorize, /token, ...) will be added one by one.
import { Router } from "express";
import { authorizeRouter } from "./route.authorize.js";
import { consentRouter } from "./route.consent.js";
import { discoveryRouter } from "./route.discovery.js";
import { healthRouter } from "./route.health.js";
import { loginRouter } from "./route.login.js";
import { registerRouter } from "./route.register.js";
import { tokenRouter } from "./route.token.js";
import { userinfoRouter } from "./route.userinfo.js";

export const rootRouter = Router();

rootRouter.use(healthRouter);
rootRouter.use(discoveryRouter);
rootRouter.use(authorizeRouter);
rootRouter.use(loginRouter);
rootRouter.use(registerRouter);
rootRouter.use(consentRouter);
rootRouter.use(tokenRouter);
rootRouter.use(userinfoRouter);
