/**
 * Absolute site origin, used for metadataBase, OpenGraph URLs, canonicals, and
 * the sitemap. Getting this wrong is silent: pages render fine and every
 * absolute URL points at localhost.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL — set this once a custom domain exists.
 *   2. VERCEL_PROJECT_PRODUCTION_URL — the project's production domain, which
 *      Vercel injects at build time. Deliberately the *production* domain and
 *      not VERCEL_URL: preview deployments should still emit canonical and
 *      sitemap URLs pointing at production, not at the preview.
 *   3. localhost, for development.
 *
 * This module is server-only (nothing under "use client" imports it), so the
 * unprefixed Vercel variable is readable here.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  return "http://localhost:3000";
}

/**
 * The only place the project's name appears outside of page copy.
 */
export const siteConfig = {
  name: "Synapse",
  tagline: "A working memory for LLM engineering",
  description:
    "Notes on retrieval, orchestration, inference, protocols, AI security, and evaluation — written once, linked into a knowledge graph, and answerable with citations.",
  author: "Anmol Raj Verma",
  url: resolveSiteUrl(),
} as const;
