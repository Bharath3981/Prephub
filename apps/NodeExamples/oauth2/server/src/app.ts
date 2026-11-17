// The Express app. It loads the routes; each route file loads its controller; each controller loads its service;
// each service loads the repos it needs:
//
//   app.ts -> routes -> controllers -> services -> repos
//
// Nothing is passed around: every file imports what it uses, so you can follow the code by following the imports.
import cookieParser from "cookie-parser";
import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";
import { checkOrigin } from "./middlewares/middleware.origin.js";
import { noStore } from "./middlewares/middleware.no-store.js";
import { apiRouter } from "./routes/route.index.js";

export const app = express();

app.use("/api", noStore); // answers are never cached
app.use("/api", cookieParser()); // the cookies of the request are in req.cookies
app.use("/api", checkOrigin); // 403: another website may not send changes
app.use("/api", apiRouter); // the routes
app.use("/api", notFoundHandler); // an /api path that no route handled
app.use(errorHandler); // any error passed on with next(error) ends up here (it must come last)
