import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo root has another yarn.lock; pin Turbopack's root to this app.
  turbopack: { root: process.cwd() },
};

export default nextConfig;
