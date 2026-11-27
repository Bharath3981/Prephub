import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:5001";
/**
 * Where the /api rewrites point. Rewrites are fixed at BUILD time, but the build may need to reach the API at a
 * different address than the running server does (on AWS the build runs on a laptop, the server inside the VPC).
 * Defaults to API_URL, so local dev and compose are unchanged.
 */
const API_REWRITE_URL = process.env.API_REWRITE_URL || API_URL;

/**
 * Swagger UI (served by the API at /api-docs/) loads its files with RELATIVE urls ("./swagger-ui.css").
 * Next.js removes trailing slashes, so the page is shown at /api-docs and "./swagger-ui.css" resolves to
 * /swagger-ui.css on THIS site. Without a rewrite for those root-level files the docs page stays blank.
 */
const SWAGGER_FILES = [
  "swagger-ui.css",
  "swagger-ui-bundle.js",
  "swagger-ui-standalone-preset.js",
  "swagger-ui-init.js",
  "favicon-16x16.png",
  "favicon-32x32.png",
];

const nextConfig: NextConfig = {
  // Lets a second dev server (tests) use its own build folder instead of clobbering .next.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  // The Dockerfile sets this: build a self-contained server in .next/standalone (only the files it needs).
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Next.js 16 checks every page in dev for "instant navigation". The admin pages sit behind a client-side
  // login guard that does not render them until the user is known, so the check cannot see them ("segment was
  // dropped from rendering"). "manual-warning" validates only pages that export `instant`, so no per-page opt-out.
  //experimental: { instantInsights: { validationLevel: "manual-warning" } },
  cacheComponents: true, // Next.js 16: dynamic by default, cache on purpose with "use cache"
  // The repo root has a stray yarn.lock too; pin Turbopack's root to this app (silences the warning).
  turbopack: { root: process.cwd() },
  async rewrites() {
    return [
      // The browser calls the web app (same origin); Next.js forwards /api/* to the API.
      // Result: no CORS, and the API's httpOnly cookies are first-party cookies of this site.
      { source: "/api/:path*", destination: `${API_REWRITE_URL}/api/:path*` },
      // Handy while developing: the Swagger docs through the same address.
      { source: "/api-docs", destination: `${API_REWRITE_URL}/api-docs/` },
      { source: "/api-docs/:path*", destination: `${API_REWRITE_URL}/api-docs/:path*` },
      ...SWAGGER_FILES.map((file) => ({ source: `/${file}`, destination: `${API_REWRITE_URL}/api-docs/${file}` })),
    ];
  },
};

export default nextConfig;
