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
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/test/**"],
};

export default createJestConfig(config);
