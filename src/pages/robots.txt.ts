import type { APIRoute } from "astro";
import { theme } from "../theme.config";

/** robots.txt with the sitemap address (built from siteUrl in src/theme.config.ts). */
export const GET: APIRoute = ({ site }) => {
  const base = (site?.href ?? theme.siteUrl + "/").replace(/\/$/, "");
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap-index.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
