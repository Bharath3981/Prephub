import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components: everything is rendered per request by default, and you choose what to cache with "use cache".
  cacheComponents: true,
};

export default nextConfig;
