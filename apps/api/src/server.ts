import type { Server } from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

const server: Server = app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Stop accepting new connections, let in-flight requests finish, then exit.
const shutdown = (reason: string, exitCode: number) => {
  console.log(`Shutting down (${reason})...`);
  server.close(() => process.exit(exitCode));
  // Safety net: force-exit if connections refuse to close.
  setTimeout(() => process.exit(exitCode), 10_000).unref();
};

// Normal stop signals (Ctrl+C, `docker stop`, a deploy).
process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("SIGTERM", () => shutdown("SIGTERM", 0));

// Last line of defence: after these the process state is unreliable, so log, exit, and
// let a supervisor (Docker, PM2, ECS) restart us.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
  shutdown("unhandledRejection", 1);
});
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown("uncaughtException", 1);
});
