/**
 * Theme settings. Site name, SEO defaults and switches live here; page copy lives in the section components
 * (src/components/sections/<page>/) and in the content collections (src/content/).
 */
export interface ThemeConfig {
  /** Your live URL, no trailing slash. Used for canonical links, Open Graph and the sitemap. */
  siteUrl: string;
  /** Shown in the browser tab after each page title. */
  siteName: string;
  /** Browser tab title of the home page. */
  homeTitle: string;
  /** Default meta description. */
  description: string;
  /**
   * Smooth wheel scrolling with Lenis (the original design has none; off by default).
   * Touch screens and reduced motion always scroll natively.
   */
  smoothScroll: boolean;
  /** Your purchase or "Get started" link (optional; no page uses it by default). */
  buyUrl: string;
}

export const theme: ThemeConfig = {
  siteUrl: "https://nuvin-astro.flowmance.com",
  siteName: "Nuvin",
  homeTitle: "Nuvin - Agency & Studio",
  description: "Nuvin is a refined agency theme built for creators who expect nothing less than perfection.",
  smoothScroll: false,
  buyUrl: "",
};
