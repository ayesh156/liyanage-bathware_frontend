import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
import fs from "fs";

const APP_VERSION = String(Date.now());

function versionJsonPlugin(version: string): Plugin {
  let outDir = "dist";
  return {
    name: "version-json-plugin",
    configResolved(config) {
      outDir = config.build.outDir || "dist";
    },
    writeBundle() {
      const targetDir = path.resolve(__dirname, outDir);
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(
        path.join(targetDir, "version.json"),
        JSON.stringify({ version }, null, 2),
        "utf-8"
      );
    },
  };
}

/**
 * Redirects `/` and the subpath without a trailing slash (e.g. `/demo/bathware-pos`)
 * to `/demo/bathware-pos/` before Vite's base middleware runs so no base-URL
 * warning screen is shown during local dev or preview.
 */
function demoSubpathRedirectPlugin(normalizedBase: string): Plugin {
  const noTrailing = normalizedBase.replace(/\/+$/, "");
  const attachMiddleware = (middlewares: { use: Function }) => {
    middlewares.use((req: { url?: string }, res: { statusCode: number; setHeader: Function; end: Function }, next: Function) => {
      const rawUrl = req.url || "/";
      const [pathname, search = ""] = rawUrl.split("?");
      if (pathname === "/" || pathname === noTrailing) {
        res.statusCode = 302;
        res.setHeader("Location", normalizedBase + (search ? `?${search}` : ""));
        res.end();
        return;
      }
      next();
    });
  };

  return {
    name: "demo-subpath-redirect-plugin",
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

/**
 * Updates `<title>` and Apple web-app title in `index.html` for demo builds.
 */
function demoHtmlTransformPlugin(): Plugin {
  return {
    name: "demo-html-transform-plugin",
    transformIndexHtml(html) {
      return html
        .replace(
          /<title>.*?<\/title>/i,
          "<title>AquaCraft Bathware POS — Live Demo | Nebula Infinite</title>"
        )
        .replace(
          /content="Liyanage POS"/gi,
          'content="AquaCraft POS"'
        );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isDemo = env.VITE_DEMO_MODE === "true" || process.env.VITE_DEMO_MODE === "true";
  const rawSubpath = env.VITE_DEMO_SUBPATH || process.env.VITE_DEMO_SUBPATH || "/demo/bathware-pos";
  const normalizedBase = isDemo
    ? `/${rawSubpath.replace(/^\/+|\/+$/g, "")}/`
    : "/";

  return {
    base: normalizedBase,
    define: {
      __APP_VERSION__: JSON.stringify(APP_VERSION),
    },
    server: {
      host: "::",
      port: 5173,
      fs: {
        allow: [".", "./src"],
        deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**"],
      },
    },
    build: {
      outDir: "dist",
      rollupOptions: {
        output: {
          manualChunks: {
            // React core
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            
            // Radix UI components - split by category
            'radix-overlays': [
              '@radix-ui/react-dialog',
              '@radix-ui/react-alert-dialog',
              '@radix-ui/react-popover',
              '@radix-ui/react-tooltip',
              '@radix-ui/react-hover-card',
              '@radix-ui/react-context-menu',
              '@radix-ui/react-dropdown-menu',
            ],
            'radix-forms': [
              '@radix-ui/react-checkbox',
              '@radix-ui/react-radio-group',
              '@radix-ui/react-select',
              '@radix-ui/react-switch',
              '@radix-ui/react-slider',
              '@radix-ui/react-label',
            ],
            'radix-navigation': [
              '@radix-ui/react-accordion',
              '@radix-ui/react-tabs',
              '@radix-ui/react-menubar',
              '@radix-ui/react-navigation-menu',
              '@radix-ui/react-scroll-area',
            ],
            'radix-misc': [
              '@radix-ui/react-avatar',
              '@radix-ui/react-progress',
              '@radix-ui/react-separator',
              '@radix-ui/react-toast',
              '@radix-ui/react-toggle',
              '@radix-ui/react-toggle-group',
              '@radix-ui/react-slot',
              '@radix-ui/react-collapsible',
              '@radix-ui/react-aspect-ratio',
            ],
            
            // Heavy libraries
            'charts': ['recharts'],
            '3d': ['three', '@react-three/fiber', '@react-three/drei'],
            'animations': ['framer-motion'],
            'ui-utils': [
              'class-variance-authority',
              'clsx',
              'tailwind-merge',
              'cmdk',
              'date-fns',
              'embla-carousel-react',
              'input-otp',
              'lucide-react',
              'vaul',
            ],
            'forms': [
              'react-hook-form',
              '@hookform/resolvers',
              'zod',
            ],
            'i18n': ['i18next', 'react-i18next'],
            // Real product catalogue — kept in its own chunk so the app shell
            // doesn't have to parse 3500+ objects on initial page load.
            'inventory-data': ['./src/data/inventoryData'],
          },
        },
      },
    },
    plugins: [
      react(),
      isDemo ? demoSubpathRedirectPlugin(normalizedBase) : null,
      isDemo ? demoHtmlTransformPlugin() : null,
      !isDemo ? versionJsonPlugin(APP_VERSION) : null,
      !isDemo
        ? VitePWA({
            registerType: "autoUpdate",
            injectRegister: "auto",
            includeAssets: [
              "favicon.ico",
              "apple-touch-icon.png",
              "pwa-192x192.png",
              "pwa-512x512.png",
              "pwa-maskable-512x512.png",
            ],
            manifest: {
              name: "Liyanage Bathware POS",
              short_name: "Liyanage POS",
              description: "Liyanage Bathware Point of Sale & Inventory System",
              start_url: "/",
              scope: "/",
              display: "standalone",
              theme_color: "#0f172a",
              background_color: "#0f172a",
              icons: [
                {
                  src: "/pwa-192x192.png",
                  sizes: "192x192",
                  type: "image/png",
                  purpose: "any",
                },
                {
                  src: "/pwa-512x512.png",
                  sizes: "512x512",
                  type: "image/png",
                  purpose: "any",
                },
                {
                  src: "/pwa-maskable-512x512.png",
                  sizes: "512x512",
                  type: "image/png",
                  purpose: "maskable",
                },
              ],
            },
            workbox: {
              skipWaiting: true,
              clientsClaim: true,
              cleanupOutdatedCaches: true,
              navigateFallbackDenylist: [/^\/api/, /^\/socket\.io/, /^\/version\.json/],
              runtimeCaching: [
                {
                  urlPattern: ({ url }) =>
                    url.pathname.startsWith("/api") ||
                    url.pathname.startsWith("/socket.io") ||
                    url.pathname === "/version.json",
                  handler: "NetworkOnly",
                },
              ],
            },
          })
        : null,
    ].filter(Boolean) as Plugin[],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
