import { defineConfig } from "vite";

// Vite is only a static file server with live reload here: every folder is a plain page (index.html + a script), no build step.
export default defineConfig({
  server: {
    // A fixed port, so the address of the examples never changes.
    port: 5189,
    strictPort: true,
  },
});
