import type { Server } from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/util.logger.js";
import { registerJobs } from "./jobs/job.index.js";
import { prisma } from "./repos/repo.client.js";

registerJobs(); // connect background jobs to their handlers
const app = createApp();

const server: Server = app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Stop accepting new connections, let in-flight requests finish, then exit.
const shutdown = (reason: string, exitCode: number) => {
  logger.info(`Shutting down (${reason})...`);
  // Stop accepting requests, then release the database connections before exiting.
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(exitCode));
  });
  // Safety net: force-exit if connections refuse to close.
  setTimeout(() => process.exit(exitCode), 10_000).unref();
};

// Normal stop signals (Ctrl+C, `docker stop`, a deploy).
process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("SIGTERM", () => shutdown("SIGTERM", 0));

// Last line of defence: after these the process state is unreliable, so log, exit, and
// let a supervisor (Docker, PM2, ECS) restart us.
process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled promise rejection");
  shutdown("unhandledRejection", 1);
});
process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");
  shutdown("uncaughtException", 1);
});
