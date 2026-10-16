/**

 * Interview questions that were replaced by the rewritten sets (see docs/PDF-QUESTIONS-PLAN.md). The seed only adds and updates,
 * so it deletes these by slug, unless the slug is still in the catalog. The full text is archived in
 * archive/removed-questions-2026-10.json. Generated from that archive.
 */
export const retiredEntries: Record<string, string[]> = {
  // Moved to the JavaScript "Coding Questions" section (same slugs).
  "coding-round/interview-questions": [
    "two-sum", "string-problems-palindrome-reverse-duplicates-frequency", "group-anagrams", "merge-two-objects-nested-spread",
    "group-array-of-objects-by-key", "timer-hh-mm-ss-with-setinterval", "flatten-nested-array", "sum-with-infinite-currying",
    "promise-all-polyfill", "javascript-output-based-quick-fire",
  ],
  "javascript/interview-questions": [
    "what-is-a-closure", "explain-the-event-loop", "var-let-const", "promises-vs-async-await",
    "this-keyword", "hoisting-and-tdz", "equality-operators", "prototypes",
    "promise-combinators", "microtask-output-order", "debounce-vs-throttle",
  ],
  "react/interview-questions": [
    "react-what-is-react", "virtual-dom-reconciliation", "react-jsx-what-it-is", "react-function-vs-class-components",
    "state-vs-props", "react-one-way-data-flow", "react-strict-mode", "keys-in-lists",
    "react-how-rendering-works", "react-conditional-rendering-gotchas", "controlled-vs-uncontrolled", "react-lifting-state-up",
    "react-composition-vs-inheritance", "react-fragments-portals-refs", "react-rules-of-hooks", "react-usestate-details",
    "useeffect-cleanup", "react-useeffect-dependencies", "react-useref", "memo-usememo-usecallback",
    "react-usereducer-vs-usestate", "context-performance", "custom-hooks", "react-uselayouteffect-vs-useeffect",
    "react-usetransition-usedeferredvalue", "react-useid-and-other-hooks", "react-state-management-options", "react-context-vs-redux",
    "react-server-state-vs-client-state", "react-fetching-data-pitfalls", "react-forms-react-hook-form", "react-useactionstate-forms-react19",
    "react-performance-optimisation", "react-why-component-rerenders", "react-code-splitting-lazy-suspense", "react-virtualisation-large-lists",
    "react-compiler", "error-boundaries", "react-portals-modals", "react-hoc-render-props-hooks",
    "react-concurrent-rendering", "react-server-components", "react-synthetic-events-delegation", "react-ssr-hydration-streaming",
    "react-19-new-features", "react-testing-library-philosophy", "react-accessibility-basics", "react-typescript-patterns",
    "react-security-xss", "react-project-structure-best-practices", "react-scenario-infinite-loop", "react-scenario-stale-closure",
    "react-scenario-debounced-search", "react-scenario-reusable-select-component", "react-scenario-state-not-updating", "react-tell-me-about-your-project",
  ],
  "node-js/interview-questions": [
    "node-what-is-nodejs-interview", "is-node-single-threaded", "node-vs-browser-javascript", "node-commonjs-vs-esm",
    "node-npm-package-json-semver", "node-process-object-globals", "node-explain-event-loop", "event-loop-phases",
    "nexttick-vs-setimmediate", "microtasks-vs-macrotasks", "blocking-the-event-loop", "starving-the-event-loop",
    "node-callbacks-promises-async-await", "node-eventemitter", "node-fs-sync-vs-async", "streams-and-backpressure",
    "node-buffers", "node-http-module-server", "cluster-vs-worker-threads", "node-crypto-module",
    "node-express-middleware", "express-error-middleware", "node-express-routing-structure", "node-validation-zod-express",
    "node-auth-in-express", "node-cors-helmet-security-middleware", "node-file-uploads-multer", "node-rate-limiting-express",
    "node-rest-api-design-node", "operational-vs-programmer-errors", "unhandled-rejections", "custom-error-classes",
    "async-error-handling", "node-graceful-shutdown", "node-logging-best-practices", "node-timeouts-retries-resilience",
    "node-performance-checklist", "n-plus-one-query", "compression-and-keepalive", "node-memory-leaks",
    "node-garbage-collection-v8", "node-scaling-horizontally-stateless", "node-connection-pooling", "node-orm-prisma-vs-raw-sql",
    "node-sql-injection-prevention", "node-transactions-and-race-conditions", "node-environment-configuration-interview", "node-common-vulnerabilities",
    "access-and-refresh-tokens", "node-testing-strategy", "node-debugging-tools", "node-docker-containerise",
    "node-pm2-vs-containers", "node-nodeenv-production", "node-scenario-api-slow-under-load", "node-scenario-cpu-heavy-task",
    "node-scenario-handle-many-connections", "node-scenario-callbacks-to-async", "node-scenario-design-job-queue", "node-scenario-implement-rate-limiter",
    "node-tell-me-about-your-project",
  ],
};

/** Tags those entries used; deleted once nothing uses them any more. */
export const retiredEntryTags: string[] = [
  "accessibility", "architecture", "async", "authentication", "basics", "closures",
  "coding", "components", "concurrency", "concurrent", "config", "context",
  "core-modules", "data-fetching", "database", "debugging", "deployment", "docker",
  "effects", "errors", "event-loop", "events", "express", "files",
  "forms", "functions", "hooks", "http", "javascript", "jsx",
  "jwt", "lists", "logging", "middleware", "modules", "node-js",
  "objects", "operations", "patterns", "performance", "production", "promises",
  "queues", "react", "react-19", "refs", "reliability", "rendering",
  "rest", "scaling", "scope", "security", "server-components", "ssr",
  "state", "streams", "suspense", "tanstack-query", "testing", "tooling",
  "typescript", "validation",
];
