import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:5001";

const nextConfig: NextConfig = {
  // Lets a second dev server (tests) use its own build folder instead of clobbering .next.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  async rewrites() {
    return [
      // The browser calls the web app (same origin); Next.js forwards /api/* to the API.
      // Result: no CORS, and the API's httpOnly cookies are first-party cookies of this site.
      { source: "/api/:path*", destination: `${API_URL}/api/:path*` },
      // Handy while developing: the Swagger docs through the same address.
      { source: "/api-docs", destination: `${API_URL}/api-docs/` },
      { source: "/api-docs/:path*", destination: `${API_URL}/api-docs/:path*` },
    ];
  },
};

export default nextConfig;
