import { collections, guidePath } from "./guides";

/** Facts about Aro that more than one page states. */
export const SITE_URL = "https://aro.computer";
export function isExternal(href: string) {
  const url = new URL(href, SITE_URL);
  return (
    (url.protocol === "https:" || url.protocol === "http:") &&
    url.origin !== SITE_URL
  );
}

export const GITHUB_URL = "https://github.com/arocomputer";

/** Aro's code, read in Aro's design (api/blob.ts): link here for a file, and to GitHub for the project itself. */
export const BLOB_URL = "https://blob.aro.computer";
export const CONTACT_EMAIL = "contact@aro.computer";
export const LEGAL_EMAIL = "legal@aro.computer";
/** The legal operator the privacy policy names. */
export const LEGAL_ENTITY = "Fischer Hunt, doing business as Aro Computer Co.";
/**
 * Every public page and the name a back link uses for it. The sitemap lists
 * these, so add a page here when you add it to the site.
 */
export const PAGES: Record<string, string> = {
  "/": "Home",
  "/ask": "Ask",
  "/ai": "Ai",
  "/diffuse": "Diffuse",
  "/ai/changelog": "Changelog",
  "/ask/changelog": "Changelog",
  "/diffuse/changelog": "Changelog",
  ...Object.fromEntries(
    collections.flatMap(({ product, guides }) =>
      guides.map(({ slug, title }) => [guidePath(product, slug), title]),
    ),
  ),
  "/font": "Aro Font",
  "/manifesto": "Manifesto",
  "/papers": "Papers",
  "/papers/when-a-save-is-really-saved": "When a save is really saved",
  "/privacy": "Privacy",
};
