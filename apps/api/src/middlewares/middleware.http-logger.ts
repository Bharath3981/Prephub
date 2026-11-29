import type { IncomingMessage, ServerResponse } from "node:http";
import { pinoHttp } from "pino-http";
import { logger } from "../utils/util.logger.js";

/**
 * Logs one line per request when it finishes: method, url, status code, duration.
 * It reuses the id from the request-id middleware, so a log line, an error response
 * and the X-Request-Id header all share the same id.
 */
export const httpLogger = pinoHttp<IncomingMessage, ServerResponse, never>({
  logger,
  genReqId: (req) => (req as { id?: string }).id ?? "unknown",
  // Pick the log level from the outcome: 5xx = error, 4xx = warn, otherwise info.
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },
  // Log only what is useful; the default would dump every request/response header.
  serializers: {
    req: (req: { id: unknown; method?: string; url?: string }) => ({
      id: req.id,
      method: req.method,
      // The Google callback carries a one-time code in its address: keep it out of the log.
      url: req.url?.replace(/([?&](?:code|state)=)[^&]*/g, "$1[redacted]"),
    }),
    res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
  },
  // Health checks are called constantly by load balancers; keep them out of the logs.
  autoLogging: { ignore: (req) => req.url === "/health" || (req.url ?? "").startsWith("/api-docs") },
});
