import path from "node:path";
import { defineConfig } from "vite";

// The home page finds the problems with import.meta.glob. A problem folder created or deleted while the server runs does not
// always refresh that list on its own, so this plugin drops the cached home module and reloads the open pages.
// A problem page is <category>/<difficulty>/<slug>/index.html, so it is four path parts deep.
const refreshHomeWhenProblemsChange = () => ({
  name: "refresh-home-when-problems-change",
  configureServer(server) {
    const onChange = (file) => {
      const parts = path.relative(server.config.root, file).split(path.sep);
      if (parts.length !== 4 || parts[3] !== "index.html") return;
      server.moduleGraph.getModulesByFile(path.resolve(server.config.root, "shared/home.js"))?.forEach((mod) => server.moduleGraph.invalidateModule(mod));
      server.ws.send({ type: "full-reload" });
    };
    server.watcher.on("add", onChange);
    server.watcher.on("unlink", onChange);
  },
});

// Vite is only a static file server with live reload here: every problem is a folder with its own index.html, no build step.
export default defineConfig({
  plugins: [refreshHomeWhenProblemsChange()],
  server: {
    // A fixed port, so the address never changes (the plain JavaScript examples use 5189).
    port: 5190,
    strictPort: true,
  },
});
