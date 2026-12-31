// Builds the CMS admin apart from the site, because it is a React app and the site is a Solid one
import { defineConfig, type Plugin } from "vite";
import { resolve } from "path";

// Decap's Markdown editor imports a default export that this package does not
// have.
const UNIST_PATCH = `\nexport {visitParents as default} from './lib/index.js';`;

// Far above Decap's own size, because only editors load the admin and its size
// is not a concern.
const CHUNK_SIZE_WARNING_LIMIT_KB = 10_000;

const reloadOnConfigYml = (configYmlPath: string): Plugin => ({
  name: "reload-on-config-yml",
  configureServer(server) {
    server.watcher.add(configYmlPath);
    server.watcher.on("change", (file) => {
      if (file === configYmlPath) {
        server.ws.send({ type: "full-reload" });
      }
    });
  },
});

const appendUnistDefaultExport = {
  filter: {
    id: {
      include: /unist-util-visit-parents[/\\]index\.js/,
      exclude: /decap-cms-widget-markdown/,
    },
    code: "export {",
  },
  handler: (code: string) => ({ code: code + UNIST_PATCH, map: null }),
};

const fixMissingDefaultExports: Plugin = {
  name: "fix-missing-default-exports",
  config: () => ({
    optimizeDeps: {
      rolldownOptions: {
        plugins: [
          {
            name: "fix-missing-default-exports",
            transform: appendUnistDefaultExport,
          },
        ],
      },
    },
  }),
  transform: appendUnistDefaultExport,
};

export default defineConfig({
  root: resolve(import.meta.dirname, "admin"),
  base: "/admin/",
  publicDir: resolve(import.meta.dirname, "public/admin"),
  plugins: [
    reloadOnConfigYml(resolve(import.meta.dirname, "public/admin/config.yml")),
    fixMissingDefaultExports,
  ],
  resolve: {
    alias: { "~": resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 5174,
    // The browser reaches this server through the site's proxy, so its update
    // socket has to as well.
    hmr: { clientPort: 5173, path: "/admin/" },
  },
  // Apart from the site's, because sharing one cache caused errors on startup.
  cacheDir: "node_modules/.vite-admin",
  build: {
    outDir: resolve(import.meta.dirname, "public/admin"),
    // The public folder is the output folder, so there is nothing to copy.
    copyPublicDir: false,
    chunkSizeWarningLimit: CHUNK_SIZE_WARNING_LIMIT_KB,
    // Keeps config.yml, which is generated into this folder before the build.
    emptyOutDir: false,
  },
});
