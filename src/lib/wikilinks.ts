/**
 * Wikilinks — design.md §3.
 *
 *   [[chunking-strategies]]              → link, label = target note's title
 *   [[chunking-strategies|the chunker]]  → link, label = "the chunker"
 *
 * A link to a slug that does not exist is not an error. It renders as a ghost:
 * a dashed, non-navigable span, and (phase 2) a distinct node in the graph.
 * Ghosts are the site's to-do list.
 *
 * This module owns the pattern. Two consumers share it: extraction (for edges
 * and backlinks, over raw source) and the remark plugin (for rendering). They
 * must agree, so neither gets its own regex.
 */

export const WIKILINK_PATTERN = /\[\[\s*([^[\]|\n]+?)\s*(?:\|\s*([^[\]\n]+?)\s*)?\]\]/g;

export interface WikilinkRef {
  /** Normalised target slug. */
  slug: string;
  /** Display text, if the author supplied one. */
  label?: string;
}

/**
 * Wikilinks inside code are examples, not links. Blanking code spans before
 * extraction keeps a note *about* wikilinks from linking to its own examples.
 * Replacement preserves newlines so any future line-number mapping stays sane.
 */
function blankCode(source: string): string {
  const blank = (match: string) => match.replace(/[^\n]/g, " ");
  return source
    .replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1[^\n]*$/gm, blank)
    .replace(/`[^`\n]*`/g, blank);
}

export function normaliseSlug(raw: string): string {
  return raw
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.mdx?$/i, "")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

/** Every wikilink target in a note body, in document order, de-duplicated. */
export function extractWikilinks(source: string): WikilinkRef[] {
  const seen = new Set<string>();
  const refs: WikilinkRef[] = [];
  for (const match of blankCode(source).matchAll(WIKILINK_PATTERN)) {
    const slug = normaliseSlug(match[1] ?? "");
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    refs.push(match[2] ? { slug, label: match[2] } : { slug });
  }
  return refs;
}
