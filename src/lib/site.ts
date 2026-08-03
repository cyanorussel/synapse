/**
 * The only place the project's name appears outside of page copy.
 * Rename here (design.md, header note).
 */
export const siteConfig = {
  name: "Synapse",
  tagline: "A working memory for LLM engineering",
  description:
    "Notes on retrieval, agent orchestration, protocols, AI security, and evaluation — written once, linked into a knowledge graph, and answerable with citations.",
  author: "Anmol Raj Verma",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
