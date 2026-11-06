import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Standalone app on its own port (playground uses 5173). Tailwind v4 runs as a Vite plugin: no config file needed.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true,
    // The "place an order" example talks to the PrepHub API (port 5001). Calling /api/... on this origin and letting Vite forward it
    // means the browser sees ONE origin, so no CORS setting is needed in the API.
    proxy: {
      "/api": "http://localhost:5001",
      // The "products" example talks to the plain Node API in apps/NodeExamples/products-api (yarn products-api:dev, port 3200).
      // "/products-api/products" becomes "/products" on that server.
      "/products-api": { target: "http://localhost:3200", rewrite: (path) => path.replace(/^\/products-api/, "") },
    },
  },
  preview: { port: 5174, strictPort: true },
});
