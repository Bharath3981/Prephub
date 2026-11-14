import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { ConfigError, parseEnv } from "./env.schema.js";

// A fresh random secret for every run, so no real-looking secret is written in the code.
const goodSecret = randomBytes(48).toString("base64");
const databaseUrl = "postgresql://appuser:supersecretdbpassword@localhost:5432/appdb";
const valid = { DATABASE_URL: databaseUrl, EXAMPLE_JWT_SECRET: goodSecret };

// Runs parseEnv and returns the ConfigError message (the test fails if it does not throw).
const messageFor = (source: Record<string, string | undefined>): string => {
  try {
    parseEnv(source);
  } catch (error) {
    assert.ok(error instanceof ConfigError, "expected a ConfigError");
    return error.message;
  }
  assert.fail("expected parseEnv to throw");
};

test("valid settings load, and the defaults apply", () => {
  const env = parseEnv(valid);
  assert.equal(env.jwt.secret, goodSecret);
  assert.equal(env.jwt.issuer, "jwt-auth-example");
  assert.equal(env.jwt.audience, "jwt-auth-example-web");
  assert.equal(env.jwt.accessTtlSeconds, 600);
  assert.equal(env.session.idleDays, 7);
  assert.equal(env.session.absoluteDays, 30);
  assert.equal(env.cookie.secure, true);
  assert.equal(env.isProduction, false);
  assert.equal(env.port, 5003);
});

test("values from the environment are used, and numbers may arrive as text", () => {
  const env = parseEnv({
    ...valid,
    EXAMPLE_JWT_ISSUER: "my-issuer",
    EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "300",
    EXAMPLE_REFRESH_IDLE_DAYS: "3",
    EXAMPLE_REFRESH_ABSOLUTE_DAYS: "10",
    EXAMPLE_COOKIE_SECURE: "false",
  });
  assert.equal(env.jwt.issuer, "my-issuer");
  assert.equal(env.jwt.accessTtlSeconds, 300);
  assert.equal(env.session.idleDays, 3);
  assert.equal(env.session.absoluteDays, 10);
  assert.equal(env.cookie.secure, false);
});

test("a blank setting counts as not set, so the default applies", () => {
  const env = parseEnv({ ...valid, EXAMPLE_JWT_ISSUER: "", EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "" });
  assert.equal(env.jwt.issuer, "jwt-auth-example");
  assert.equal(env.jwt.accessTtlSeconds, 600);
});

test("a missing secret fails and tells how to fix it", () => {
  const message = messageFor({ DATABASE_URL: databaseUrl });
  assert.match(message, /EXAMPLE_JWT_SECRET/);
  assert.match(message, /\.env\.example/);
});

test("a blank secret counts as missing", () => {
  assert.match(messageFor({ ...valid, EXAMPLE_JWT_SECRET: "" }), /EXAMPLE_JWT_SECRET: is not set/);
});

test("a secret that is too short fails", () => {
  assert.match(messageFor({ ...valid, EXAMPLE_JWT_SECRET: "tooShort123" }), /EXAMPLE_JWT_SECRET: is too weak/);
});

test("a long but repeated secret fails", () => {
  assert.match(messageFor({ ...valid, EXAMPLE_JWT_SECRET: "a".repeat(64) }), /EXAMPLE_JWT_SECRET: is too weak/);
  assert.match(messageFor({ ...valid, EXAMPLE_JWT_SECRET: "abcabcabcabcabcabcabcabcabcabcabcabcabcabcabcabc" }), /is too weak/);
});

test("a placeholder text fails even when it is long enough", () => {
  const placeholder = "replace-with-a-random-value-from-openssl-rand-base64-48";
  assert.match(messageFor({ ...valid, EXAMPLE_JWT_SECRET: placeholder }), /EXAMPLE_JWT_SECRET: is too weak/);
});

test("a missing database url fails and names the setting", () => {
  const message = messageFor({ EXAMPLE_JWT_SECRET: goodSecret });
  assert.match(message, /DATABASE_URL/);
});

test("the error message never contains a secret or the database password", () => {
  const weak = "weakSecretValue99";
  const message = messageFor({ DATABASE_URL: databaseUrl, EXAMPLE_JWT_SECRET: weak, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "5" });
  assert.ok(!message.includes(weak), "the weak secret appears in the message");
  assert.ok(!message.includes("supersecretdbpassword"), "the database password appears in the message");
  assert.ok(!message.includes(databaseUrl), "the database url appears in the message");
});

test("every problem is reported together", () => {
  const message = messageFor({ EXAMPLE_JWT_SECRET: "short", EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "5" });
  assert.match(message, /DATABASE_URL/);
  assert.match(message, /EXAMPLE_JWT_SECRET/);
  assert.match(message, /EXAMPLE_ACCESS_TOKEN_TTL_SECONDS/);
});

test("the access token lifetime must be between 60 and 900 seconds, and a number", () => {
  assert.match(messageFor({ ...valid, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "30" }), /EXAMPLE_ACCESS_TOKEN_TTL_SECONDS/);
  assert.match(messageFor({ ...valid, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "901" }), /EXAMPLE_ACCESS_TOKEN_TTL_SECONDS/);
  assert.match(messageFor({ ...valid, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "ten minutes" }), /EXAMPLE_ACCESS_TOKEN_TTL_SECONDS/);
  assert.equal(parseEnv({ ...valid, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "60" }).jwt.accessTtlSeconds, 60);
  assert.equal(parseEnv({ ...valid, EXAMPLE_ACCESS_TOKEN_TTL_SECONDS: "900" }).jwt.accessTtlSeconds, 900);
});

test("the idle limit must not be larger than the absolute limit", () => {
  const message = messageFor({ ...valid, EXAMPLE_REFRESH_IDLE_DAYS: "20", EXAMPLE_REFRESH_ABSOLUTE_DAYS: "10" });
  assert.match(message, /EXAMPLE_REFRESH_IDLE_DAYS/);
  assert.equal(parseEnv({ ...valid, EXAMPLE_REFRESH_IDLE_DAYS: "10", EXAMPLE_REFRESH_ABSOLUTE_DAYS: "10" }).session.idleDays, 10);
});

test("production refuses a cookie that is not Secure", () => {
  assert.match(messageFor({ ...valid, NODE_ENV: "production", EXAMPLE_COOKIE_SECURE: "false" }), /EXAMPLE_COOKIE_SECURE/);
  assert.equal(parseEnv({ ...valid, NODE_ENV: "production" }).cookie.secure, true);
  assert.equal(parseEnv({ ...valid, NODE_ENV: "production" }).isProduction, true);
  assert.equal(parseEnv({ ...valid, NODE_ENV: "development", EXAMPLE_COOKIE_SECURE: "false" }).cookie.secure, false);
});

test("only true or false is accepted for the cookie setting", () => {
  assert.match(messageFor({ ...valid, EXAMPLE_COOKIE_SECURE: "yes" }), /EXAMPLE_COOKIE_SECURE/);
});

test("the port of the PrepHub API is never used", () => {
  assert.equal(parseEnv({ ...valid, PORT: "5001" }).port, 5003);
});

test("the settings cannot be changed afterwards", () => {
  const env = parseEnv(valid);
  assert.throws(() => {
    (env.jwt as { issuer: string }).issuer = "hacked";
  }, TypeError);
  assert.equal(env.jwt.issuer, "jwt-auth-example");
});
