import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5178,
    strictPort: true,
    // The browser calls /api/... on this same address and Vite forwards it to the Express server (port 5004),
    // so the browser sees ONE origin: no CORS setting is needed.
    proxy: { "/api": "http://localhost:5004" },
  },
});
