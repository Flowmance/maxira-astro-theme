// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { theme } from "./src/theme.config.ts";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Your live URL. Used for canonical links, Open Graph tags and the sitemap.
  site: theme.siteUrl,
  output: "static",
  trailingSlash: "ignore",
  // Inline the CSS (no render-blocking stylesheet request).
  build: { format: "directory", inlineStylesheets: "always" },
  integrations: [sitemap()],
});
