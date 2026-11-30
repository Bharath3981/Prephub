/**
 * API tests: the real Express app against a real Postgres test database.
 * @type {import("jest").Config}
 */
export default {
  testEnvironment: "node",
  roots: ["<rootDir>/test"],
  // SWC turns TypeScript into CommonJS, which Jest runs without experimental flags.
  transform: {
    "^.+\\.ts$": ["@swc/jest", { jsc: { parser: { syntax: "typescript" }, target: "es2022" }, module: { type: "commonjs" } }],
  },
  // Source files import "./x.js" (ES modules) although the file on disk is "x.ts".
  moduleNameMapper: { "^(\\.{1,2}/.*)\\.js$": "$1" },
  globalSetup: "<rootDir>/test/global-setup.ts", // once: create and migrate the test database
  setupFiles: ["<rootDir>/test/env.ts"], // per test file: environment variables, before the app is imported
  maxWorkers: 1, // the test files share one database
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 15_000,
  coverageProvider: "v8",
  // The admin and sign-in API. The public reading API and the teaching example are out of scope (docs/TEST-PLAN.md).
  collectCoverageFrom: ["src/**/*.ts", "!src/server.ts", "!src/**/*{delivery,example-order}*.ts"],
  // `yarn test:coverage` (and CI) fails below these.
  coverageThreshold: { global: { lines: 95, statements: 95, branches: 85, functions: 90 } },
};
