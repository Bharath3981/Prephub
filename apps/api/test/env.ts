// Runs before every test file. Every setting is given a value here, so nothing leaks in from the developer's .env.
import { testDatabaseUrl } from "./global-setup.js";

Object.assign(process.env, {
  NODE_ENV: "test",
  PORT: "5099",
  DATABASE_URL: testDatabaseUrl(),
  ACCESS_TOKEN_SECRET: "test-only-secret-that-is-long-enough-0123456789",
  ACCESS_TOKEN_TTL_MINUTES: "15",
  REFRESH_TOKEN_TTL_DAYS: "7",
  LOG_LEVEL: "fatal",
  DOCS_ENABLED: "false",
  CORS_ORIGINS: "http://localhost:3000",
  GOOGLE_CLIENT_ID: "test-client",
  GOOGLE_CLIENT_SECRET: "test-secret",
  WEB_URL: "http://localhost:3000",
  PASSWORD_RESET_TTL_MINUTES: "30",
  EMAIL_PROVIDER: "log",
  ALLOW_LOG_EMAIL: "false",
  SHOW_RESET_LINK: "false",
  SEED_ADMIN_EMAIL: "", // no admin account: each test creates the users it needs
  SEED_ADMIN_PASSWORD: "",
});
