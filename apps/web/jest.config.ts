import type { Config } from "jest";
import nextJest from "next/jest.js";

// next/jest compiles TypeScript/JSX with the compiler Next.js itself uses (SWC), mocks CSS and images, and loads
// next.config.ts and .env files. We only add what is specific to this app.
const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  // A fake browser (jsdom) that keeps Node's real fetch, Request and Response, which plain jsdom removes.
  testEnvironment: "jest-fixed-jsdom",
  roots: ["<rootDir>/src"], // keeps Jest out of .next and other build folders
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" }, // the "@/..." import alias from tsconfig.json
  clearMocks: true, // forget recorded calls between tests
  restoreMocks: true, // put spied-on functions (such as fetch) back after each test
  coverageProvider: "v8",
  // Coverage is measured on the admin console and sign-in code, which is what these tests are for. Public reading
  // pages, examples and the playground are out of scope (docs/TEST-PLAN.md).
  collectCoverageFrom: [
    "src/components/{admin,auth,ui}/**/*.{ts,tsx}",
    "src/lib/{admin,auth}/**/*.{ts,tsx}",
    "src/lib/{forms,safe-redirect,schemas,slug,utils}.ts",
    "src/lib/api/{client,errors}.ts",
    "src/hooks/**/*.ts",
    "src/app/actions.ts",
    "src/proxy.ts",
    "!src/components/ui/code-view.tsx", // only used by public pages
    "!src/**/types.ts",
    "!src/**/*.test.{ts,tsx}",
  ],
  // `yarn test:coverage` (and CI) fails below these.
  coverageThreshold: { global: { lines: 95, statements: 95, branches: 90, functions: 85 } },
};

export default createJestConfig(config);
