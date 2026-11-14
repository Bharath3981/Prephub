// The rules for the server's settings. This file only DEFINES and CHECKS them (no process.env here),
// so it can be checked on its own. config/env.ts applies it to the real environment.
//
// Every setting of this example starts with EXAMPLE_ on purpose: the server also loads apps/api/.env (for DATABASE_URL),
// and that file has names like PORT and ACCESS_TOKEN_SECRET that belong to the PrepHub API. We never read those.
import { z } from "zod";

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

// ---- the signing secret ----
// 43 characters of base64 are 256 bits of randomness; `openssl rand -base64 48` gives 64.
const MIN_SECRET_LENGTH = 43;
const MIN_DISTINCT_CHARACTERS = 16;
const PLACEHOLDER = /^(replace|change|your|example|secret|password)/i;

const isStrongSecret = (value: string): boolean =>
  value.length >= MIN_SECRET_LENGTH &&
  new Set(value).size >= MIN_DISTINCT_CHARACTERS && // rejects "aaaa..." and other repeated patterns
  !PLACEHOLDER.test(value); // rejects the text of a placeholder

// A line like `EXAMPLE_JWT_ISSUER=` in a .env file gives "". Treat it as "not set", so the default applies.
const blankAsMissing = (schema: z.ZodTypeAny) => z.preprocess((value) => (value === "" ? undefined : value), schema);

const wholeNumber = (min: number, max: number, fallback: number) =>
  blankAsMissing(z.coerce.number().int().min(min).max(max).default(fallback));

// An origin is scheme + host + optional port, exactly as a browser sends it in the Origin header: no path, no trailing slash.
const isOrigin = (value: string): boolean => {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin === value;
  } catch {
    return false;
  }
};

// "http://localhost:5177,https://app.example.com" -> ["http://localhost:5177", "https://app.example.com"]
const originList = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  )
  .pipe(
    z
      .array(
        z
          .string()
          .refine(isOrigin, "must be an origin such as http://localhost:5177 (scheme, host and optional port; no path, no trailing slash)."),
      )
      .min(1, "needs at least one origin."),
  );

const schema = z
  .object({
    // used only to refuse an insecure cookie setting in production
    NODE_ENV: z.string().optional(),

    DATABASE_URL: blankAsMissing(
      z.string({ required_error: "is not set. Run the server with `yarn dev`: it loads apps/api/.env." }),
    ),

    EXAMPLE_JWT_SECRET: blankAsMissing(
      z
        .string({
          required_error:
            "is not set. Copy .env.example to .env and put a random value in it (generate one with: openssl rand -base64 48).",
        })
        .refine(
          isStrongSecret,
          `is too weak. Use at least ${MIN_SECRET_LENGTH} random characters (openssl rand -base64 48), not a placeholder or a repeated pattern.`,
        ),
    ),

    EXAMPLE_JWT_ISSUER: blankAsMissing(z.string().min(1).default("jwt-auth-example")),
    EXAMPLE_JWT_AUDIENCE: blankAsMissing(z.string().min(1).default("jwt-auth-example-web")),

    // how long one access token lives: short, so a stolen one dies quickly
    EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: wholeNumber(60, 900, 600),

    // a session ends after this many idle days, and in any case after the absolute limit
    EXAMPLE_REFRESH_IDLE_DAYS: wholeNumber(1, 90, 7),
    EXAMPLE_REFRESH_ABSOLUTE_DAYS: wholeNumber(1, 365, 30),

    // `false` is only for plain http on a local machine; production must keep cookies Secure
    EXAMPLE_COOKIE_SECURE: blankAsMissing(z.enum(["true", "false"]).default("true")),

    // the websites allowed to send state-changing requests (login, logout, ...). Comma-separated. Anything else gets 403.
    EXAMPLE_ALLOWED_ORIGINS: blankAsMissing(originList.default("http://localhost:5177")),
  })
  .superRefine((settings, context) => {
    if (settings.EXAMPLE_REFRESH_IDLE_DAYS > settings.EXAMPLE_REFRESH_ABSOLUTE_DAYS) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["EXAMPLE_REFRESH_IDLE_DAYS"],
        message: "must not be larger than EXAMPLE_REFRESH_ABSOLUTE_DAYS.",
      });
    }
    if (settings.NODE_ENV === "production" && settings.EXAMPLE_COOKIE_SECURE === "false") {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["EXAMPLE_COOKIE_SECURE"],
        message: "must be true when NODE_ENV is production.",
      });
    }
    if (settings.NODE_ENV === "production" && settings.EXAMPLE_ALLOWED_ORIGINS.some((origin: string) => !origin.startsWith("https://"))) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["EXAMPLE_ALLOWED_ORIGINS"],
        message: "must use https when NODE_ENV is production.",
      });
    }
  });

// ---- the validated settings, grouped ----
export interface Env {
  isProduction: boolean;
  port: number;
  databaseUrl: string;
  jwt: {
    secret: string;
    issuer: string;
    audience: string;
    accessTtlSeconds: number;
  };
  session: {
    idleDays: number;
    absoluteDays: number;
  };
  cookie: {
    secure: boolean;
  };
  allowedOrigins: readonly string[];
}

const deepFreeze = <T extends object>(value: T): T => {
  for (const child of Object.values(value)) {
    if (typeof child === "object" && child !== null) deepFreeze(child);
  }
  return Object.freeze(value);
};

// Checks the settings and returns them, or throws a ConfigError that names every problem.
// The message names the setting and the rule, never the value (a secret or a database password could be in it).
export const parseEnv = (source: Record<string, string | undefined>): Env => {
  const result = schema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  - ${issue.path.join(".") || "(settings)"}: ${issue.message}`);
    throw new ConfigError(`Invalid configuration:\n${lines.join("\n")}`);
  }

  const settings = result.data;
  return deepFreeze({
    isProduction: settings.NODE_ENV === "production",
    port: 5003, // fixed on purpose: the PORT in apps/api/.env is the PrepHub API's port
    databaseUrl: settings.DATABASE_URL,
    jwt: {
      secret: settings.EXAMPLE_JWT_SECRET,
      issuer: settings.EXAMPLE_JWT_ISSUER,
      audience: settings.EXAMPLE_JWT_AUDIENCE,
      accessTtlSeconds: settings.EXAMPLE_ACCESS_TOKEN_TTL_SECONDS,
    },
    session: {
      idleDays: settings.EXAMPLE_REFRESH_IDLE_DAYS,
      absoluteDays: settings.EXAMPLE_REFRESH_ABSOLUTE_DAYS,
    },
    cookie: {
      secure: settings.EXAMPLE_COOKIE_SECURE === "true",
    },
    allowedOrigins: settings.EXAMPLE_ALLOWED_ORIGINS,
  });
};
