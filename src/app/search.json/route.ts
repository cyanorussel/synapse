import { getPublishedNotes } from "@/lib/content";
import { DOMAINS, NODE_TYPES } from "@/lib/domains";
import type { SearchDoc } from "@/lib/search-doc";

/**
 * The search corpus, emitted as a static file at build time.
 *
 * Serving it separately rather than embedding it in the RSC payload keeps note
 * pages small: the command palette fetches this once, on first open, and never
 * again. design.md §3 calls this `search.json`.
 */
export const dynamic = "force-static";

export function GET(): Response {
  const docs: SearchDoc[] = getPublishedNotes().map((note) => ({
    slug: note.slug,
    title: note.frontmatter.title,
    summary: note.frontmatter.summary,
    tags: note.frontmatter.tags,
    domain: note.domain,
    domainLabel: DOMAINS[note.domain].label,
    color: DOMAINS[note.domain].color,
    type: note.frontmatter.type,
    typeLabel: NODE_TYPES[note.frontmatter.type].label,
    updated: note.frontmatter.updated,
  }));

  return Response.json(docs, {
    headers: { "cache-control": "public, max-age=0, must-revalidate" },
  });
}
