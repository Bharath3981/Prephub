import { pino } from "pino";
import { env } from "../config/env.js";

/**
 * One shared logger for the whole app (a singleton).
 * - Production: one JSON object per line, easy for log tools to search.
 * - Development: pretty, colored output.
 * Secrets are redacted so they never reach the logs.
 */
export const logger = pino({
  level: env.LOG_LEVEL,
  redact: ["req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]'],
  ...(env.NODE_ENV === "development" && {
    transport: { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } },
  }),
});
