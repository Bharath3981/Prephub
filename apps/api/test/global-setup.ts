// Runs once before all test files. It imports nothing from the project, so it works without Jest's path mapping.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

/**
 * The database the tests may wipe: TEST_DATABASE_URL, or DATABASE_URL (environment, else .env) with "_test" added to
 * its name. It refuses any name that does not end in "_test", so development data can never be deleted by a test.
 */
export const testDatabaseUrl = (): string => {
  const dotEnv = existsSync(".env") ? (parseEnv(readFileSync(".env", "utf8")) as Record<string, string>) : {};
  const fromFile = dotEnv.DATABASE_URL;
  const raw = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? fromFile;
  if (!raw) throw new Error("Set TEST_DATABASE_URL, or DATABASE_URL in apps/api/.env");

  const url = new URL(raw);
  if (!process.env.TEST_DATABASE_URL && !url.pathname.endsWith("_test")) url.pathname += "_test";
  if (!url.pathname.endsWith("_test")) {
    throw new Error(`Refusing to run tests on database "${url.pathname.slice(1)}": its name must end in _test`);
  }
  return url.toString();
};

export default function globalSetup(): void {
  const env = { ...process.env, DATABASE_URL: testDatabaseUrl() }; // a set variable wins over .env
  const run = (command: string, args: string[]) => execFileSync(`node_modules/.bin/${command}`, args, { env, stdio: "pipe" });
  run("tsx", ["prisma/ensure-database.ts"]);
  run("prisma", ["migrate", "deploy"]);
}
