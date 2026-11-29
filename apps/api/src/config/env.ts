import { z } from "zod";

// Validate environment variables once, at startup. If something is missing or
// wrong we fail immediately with a clear message instead of crashing later.
const EnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5001),
    DATABASE_URL: z.string().url().startsWith("postgresql://"),
    // Secret that signs access tokens (JWT). Keep it long and random, never commit it.
    ACCESS_TOKEN_SECRET: z.string().min(32, "must be at least 32 characters"),
    ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().positive().default(15),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
    // Serve Swagger UI at /api-docs. Turn off in production if the docs should be private.
    DOCS_ENABLED: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    // Comma-separated list of browser origins allowed to call the API (CORS).
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((value) =>
        value
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    // "Log in with Google" (optional): set both or neither. From Google Cloud > Credentials > OAuth client.
    // An empty line in .env counts as "not set".
    GOOGLE_CLIENT_ID: z.string().trim().optional().transform((value) => value || undefined),
    GOOGLE_CLIENT_SECRET: z.string().trim().optional().transform((value) => value || undefined),
    // Public URL of the web app; reset links in emails point here.
    WEB_URL: z.string().url().default("http://localhost:3000"),
    PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().positive().default(30),
    // "log" prints emails to the server log instead of sending them (development only).
    EMAIL_PROVIDER: z.enum(["log"]).default("log"),
    // Explicit opt-in to run production with the log provider until a real one (SES) exists.
    // Reset and invite links then appear in the server log (CloudWatch), so keep that log private.
    ALLOW_LOG_EMAIL: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    // Local development only: forgot-password also RETURNS the reset link, so the web page can show it.
    // Anyone who knows an email can then take over that account, so production refuses to start with it.
    SHOW_RESET_LINK: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  })
  .superRefine((env, ctx) => {
    if (Boolean(env.GOOGLE_CLIENT_ID) !== Boolean(env.GOOGLE_CLIENT_SECRET)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [env.GOOGLE_CLIENT_ID ? "GOOGLE_CLIENT_SECRET" : "GOOGLE_CLIENT_ID"],
        message: "set both Google settings or neither",
      });
    }
    if (env.NODE_ENV === "production" && env.SHOW_RESET_LINK) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SHOW_RESET_LINK"],
        message: "must not be enabled in production: it lets anyone reset anyone's password",
      });
    }
    if (env.NODE_ENV === "production" && env.EMAIL_PROVIDER === "log" && !env.ALLOW_LOG_EMAIL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["EMAIL_PROVIDER"],
        message: "the log email provider must not be used in production (set ALLOW_LOG_EMAIL=true to accept it)",
      });
    }
  });

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
