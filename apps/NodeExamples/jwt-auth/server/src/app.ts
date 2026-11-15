// The Express app. It loads the routes; each route file loads its controller; each controller loads its service;
// each service loads the repos and utils it needs:
//
//   app.ts -> routes -> controllers -> services -> repos (SQL) and utils
//
// Nothing is passed around: every file imports what it uses, so you can follow the code by following the imports.
import cookieParser from "cookie-parser";
import express from "express";
import { jsonBody } from "./middlewares/middleware.body.js";
import { requireJson } from "./middlewares/middleware.content-type.js";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";
import { noStore } from "./middlewares/middleware.no-store.js";
import { checkOrigin } from "./middlewares/middleware.origin.js";
import { apiRouter } from "./routes/route.index.js";

export const app = express();

// The checks every /api request goes through, in this order. The cheap header checks come first,
// so a bad request is refused before its body is read.
app.use("/api", noStore); // answers are never cached
app.use("/api", cookieParser()); // the cookies of the request are in req.cookies
app.use("/api", checkOrigin); // 403: another website may not send changes
app.use("/api", requireJson); // 415: a body must be JSON
app.use(jsonBody); // 413: body too large, 400: invalid JSON; otherwise the JSON is in req.body

// The routes
app.use("/api", apiRouter);

// An /api path that no route handled
app.use("/api", notFoundHandler);

// Any error passed on with next(error) or thrown in a normal middleware ends up here (it must come last)
app.use(errorHandler);
