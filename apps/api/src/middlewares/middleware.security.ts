import cors from "cors";
import helmet from "helmet";
import { env } from "../config/env.js";

/** Sets security-related HTTP response headers (and removes X-Powered-By). */
export const securityHeaders = helmet();

/**
 * CORS: only the origins listed in CORS_ORIGINS may call the API from a browser.
 * `credentials: true` lets browsers send cookies, which our JWT login will use later.
 * Requests with no Origin header (curl, server-to-server) are not CORS requests and pass.
 */
export const corsPolicy = cors({
  origin: (origin, callback) => {
    callback(null, !origin || env.CORS_ORIGINS.includes(origin));
  },
  credentials: true,
});
