import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5177,
    strictPort: true,
    // The browser calls /api/... on this same address and Vite forwards it to the Express server (port 5003),
    // so the browser sees ONE origin: no CORS setting is needed, and cookies will work later.
    proxy: { "/api": "http://localhost:5003" },
  },
});
