// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { theme } from "./src/theme.config.ts";

/** Fetch the interaction runtime early: adds <link rel="modulepreload"> for it to every built page (no visible change). */
/** @returns {import("astro").AstroIntegration} */
function preloadRuntime() {
  return {
    name: "preload-runtime",
    hooks: {
      /** @param {{ dir: URL }} options */
      "astro:build:done": ({ dir }) => {
        const root = fileURLToPath(dir);
        const astroDir = path.join(root, "_astro");
        const main = fs.existsSync(astroDir) && fs.readdirSync(astroDir).find((f) => /^main\.[\w-]+\.js$/.test(f));
        if (!main) return;
        /** @param {string} d */
        const walk = (d) => {
          for (const f of fs.readdirSync(d)) {
            const p = path.join(d, f);
            if (fs.statSync(p).isDirectory()) walk(p);
            else if (f.endsWith(".html")) {
              const html = fs.readFileSync(p, "utf8");
              if (!html.includes(`id="ix-data"`) || html.includes("modulepreload")) continue;
              fs.writeFileSync(p, html.replace("</head>", `<link rel="modulepreload" href="/_astro/${main}"></head>`));
            }
          }
        };
        walk(root);
      },
    },
  };
}

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Your live URL. Used for canonical links, Open Graph tags and the sitemap.
  site: theme.siteUrl,
  output: "static",
  trailingSlash: "ignore",
  // Inline the CSS (no render-blocking stylesheet request).
  build: { format: "directory", inlineStylesheets: "always" },
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) }), preloadRuntime()],
});
