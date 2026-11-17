// The Express app. It loads the routes; each route file loads its controller; each controller loads its service;
// each service loads the repos it needs:
//
//   app.ts -> routes -> controllers -> services -> repos
//
// Nothing is passed around: every file imports what it uses, so you can follow the code by following the imports.
import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/middleware.error.js";
import { noStore } from "./middlewares/middleware.no-store.js";
import { apiRouter } from "./routes/route.index.js";

export const app = express();

app.use("/api", noStore); // answers are never cached
app.use("/api", apiRouter); // the routes
app.use("/api", notFoundHandler); // an /api path that no route handled
app.use(errorHandler); // any error passed on with next(error) ends up here (it must come last)
