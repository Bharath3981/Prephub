import { defineConfig } from "vite";

// A standalone app on its own port. PrepHub (Next.js) only links to it (/playground redirects here).
export default defineConfig({
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  worker: { format: "es" },
});
