import type { NextConfig } from "next";

// These work the same in both routers: nothing to migrate, but check they still work afterwards.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: process.cwd() },
  async redirects() {
    return [{ source: "/old-blog/:slug", destination: "/blog/:slug", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/store", destination: "/products" }];
  },
};

export default nextConfig;
