/**
 * Theme settings. Site name, SEO defaults and switches live here; page copy lives in the section components
 * (src/components/sections/<page>/), the shared parts (src/components/shared/) and the content collections (src/content/).
 */
export interface ThemeConfig {
  /** Your live URL, no trailing slash. Used for canonical links, Open Graph, the sitemap and robots.txt. */
  siteUrl: string;
  /** Shown in the browser tab after each page title. */
  siteName: string;
  /** Default meta description. */
  description: string;

  /** Purchase link for a demo "Buy" button (not shown anywhere yet). Leave empty for your own site. */
  buyUrl: string;
}

export const theme: ThemeConfig = {
  siteUrl: "https://maxira-astro.flowmance.com",
  siteName: "Maxira",
  description: "Maxira is a bold creative agency theme with an italic serif accent, case studies, a blog and rich scroll motion.",
  buyUrl: "",
};
