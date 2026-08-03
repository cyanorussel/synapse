import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { JSON_SCHEMA, load as loadYaml } from "js-yaml";

import { DOMAIN_SLUGS, isDomain, type Domain } from "@/lib/domains";
import { formatFrontmatterError, frontmatterSchema, type Frontmatter } from "@/lib/frontmatter";
import { extractWikilinks, type WikilinkRef } from "@/lib/wikilinks";

export const CONTENT_DIR = path.join(process.cwd(), "content");

export interface Heading {
  depth: 2 | 3;
  id: string;
  text: string;
}

export interface Note {
  slug: string;
  domain: Domain;
  /** Repo-relative, for error messages. */
  source: string;
  frontmatter: Frontmatter;
  /** MDX body with frontmatter stripped. */
  body: string;
  headings: Heading[];
  outgoing: WikilinkRef[];
  wordCount: number;
  href: string;
}

export interface NoteRef {
  slug: string;
  title: string;
  domain: Domain;
  summary: string;
  href: string;
}

export interface Corpus {
  notes: Note[];
  bySlug: ReadonlyMap<string, Note>;
  /** Slug → notes that link to it. */
  backlinks: ReadonlyMap<string, NoteRef[]>;
  /** Unresolved wikilink target → notes that reference it. The to-do list. */
  ghosts: ReadonlyMap<string, NoteRef[]>;
  /** Tag → notes carrying it, newest first. */
  tags: ReadonlyMap<string, NoteRef[]>;
}

/* -------------------------------------------------------------------------- */
/* Parsing                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Filename → slug. A leading ISO date is stripped so a blog post keeps a
 * readable, stable URL and a sane wikilink target: `[[what-mcp-solves]]`, not
 * `[[2026-08-01-what-mcp-solves]]`. The date already lives in frontmatter.
 */
function slugFromFilename(filename: string): string {
  return filename
    .replace(/\.mdx?$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}-/, "")
    .toLowerCase();
}

/**
 * h2/h3 headings for the table of contents, with ids matching rehype-slug.
 *
 * Read from source rather than the compiled tree so the TOC is available
 * without paying for a second MDX compile. Inline markdown is stripped before
 * slugging, which matches rehype-slug for every heading that isn't doing
 * something exotic; headings here are plain sentences.
 */
function extractHeadings(body: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inFence = false;

  for (const line of body.split("\n")) {
    const fence = /^\s*(```|~~~)/.exec(line);
    if (fence) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    const text = (match[2] ?? "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[\[([^[\]|]+)\|([^[\]]+)\]\]/g, "$2")
      .replace(/\[\[([^[\]|]+)\]\]/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/(\*\*|__|\*|_)/g, "")
      .trim();
    if (!text) continue;

    headings.push({ depth: match[1]?.length === 2 ? 2 : 3, id: slugger.slug(text), text });
  }

  return headings;
}

function countWords(body: string): number {
  return body
    .replace(/^[ \t]*(```|~~~)[\s\S]*?^[ \t]*\1[^\n]*$/gm, "")
    .split(/\s+/)
    .filter(Boolean).length;
}

function readNote(domain: Domain, filename: string): Note {
  const absolute = path.join(CONTENT_DIR, domain, filename);
  const source = path.posix.join("content", domain, filename);
  const raw = fs.readFileSync(absolute, "utf8");

  // JSON_SCHEMA disables YAML's timestamp type, so `created: 2026-13-45` stays
  // a string and reaches the validator instead of being rolled forward into a
  // plausible-looking Date. See the IsoDate comment in frontmatter.ts.
  const { data, content } = matter(raw, {
    engines: { yaml: (input: string) => loadYaml(input, { schema: JSON_SCHEMA }) as object },
  });
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    // Throwing here fails `next build`. That is the point (prompt.md, phase 1.2).
    throw new Error(formatFrontmatterError(source, parsed.error));
  }

  const slug = slugFromFilename(filename);
  const body = content.replace(/^\n+/, "");

  return {
    slug,
    domain,
    source,
    frontmatter: parsed.data,
    body,
    headings: extractHeadings(body),
    outgoing: extractWikilinks(body),
    wordCount: countWords(body),
    href: `/n/${slug}`,
  };
}

function toRef(note: Note): NoteRef {
  return {
    slug: note.slug,
    title: note.frontmatter.title,
    domain: note.domain,
    summary: note.frontmatter.summary,
    href: note.href,
  };
}

/* -------------------------------------------------------------------------- */
/* Corpus                                                                     */
/* -------------------------------------------------------------------------- */

function loadCorpus(): Corpus {
  if (!fs.existsSync(CONTENT_DIR)) {
    throw new Error(`No content directory at ${CONTENT_DIR}. Notes live in content/<domain>/*.mdx.`);
  }

  const notes: Note[] = [];

  for (const entry of fs.readdirSync(CONTENT_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (!isDomain(entry.name)) {
      throw new Error(
        `content/${entry.name}/ is not a known domain. Expected one of: ${DOMAIN_SLUGS.join(", ")}. ` +
          `Add it to src/lib/domains.ts (and design.md §2) or move the notes.`,
      );
    }
    for (const file of fs.readdirSync(path.join(CONTENT_DIR, entry.name))) {
      if (!/\.mdx?$/i.test(file)) continue;
      notes.push(readNote(entry.name, file));
    }
  }

  const bySlug = new Map<string, Note>();
  for (const note of notes) {
    const clash = bySlug.get(note.slug);
    if (clash) {
      throw new Error(
        `Duplicate slug "${note.slug}": ${clash.source} and ${note.source}. ` +
          `Slugs are the URL namespace and must be unique across all domains.`,
      );
    }
    bySlug.set(note.slug, note);
  }

  // Newest first everywhere unless a caller says otherwise.
  notes.sort((a, b) => b.frontmatter.updated.localeCompare(a.frontmatter.updated));

  const backlinks = new Map<string, NoteRef[]>();
  const ghosts = new Map<string, NoteRef[]>();
  for (const note of notes) {
    for (const link of note.outgoing) {
      if (link.slug === note.slug) continue; // self-links aren't backlinks
      const bucket = bySlug.has(link.slug) ? backlinks : ghosts;
      const list = bucket.get(link.slug);
      if (list) list.push(toRef(note));
      else bucket.set(link.slug, [toRef(note)]);
    }
  }

  const tags = new Map<string, NoteRef[]>();
  for (const note of notes) {
    if (note.frontmatter.draft) continue;
    for (const tag of note.frontmatter.tags) {
      const list = tags.get(tag);
      if (list) list.push(toRef(note));
      else tags.set(tag, [toRef(note)]);
    }
  }

  return { notes, bySlug, backlinks, ghosts, tags };
}

let cached: Corpus | undefined;

export function getCorpus(): Corpus {
  // Memoise in production only, so editing a note in dev shows up on reload.
  if (cached && process.env.NODE_ENV === "production") return cached;
  cached = loadCorpus();
  return cached;
}

/* -------------------------------------------------------------------------- */
/* Queries                                                                    */
/* -------------------------------------------------------------------------- */

/** Every note that should appear in indexes, feeds, and search. */
export function getPublishedNotes(): Note[] {
  return getCorpus().notes.filter((n) => !n.frontmatter.draft);
}

export function getNote(slug: string): Note | undefined {
  return getCorpus().bySlug.get(slug);
}

export function getNotesByDomain(domain: Domain): Note[] {
  return getPublishedNotes().filter((n) => n.domain === domain);
}

export function getBacklinks(slug: string): NoteRef[] {
  return getCorpus().backlinks.get(slug) ?? [];
}

export function getOutgoingRefs(note: Note): { resolved: NoteRef[]; ghosts: string[] } {
  const { bySlug } = getCorpus();
  const resolved: NoteRef[] = [];
  const ghostSlugs: string[] = [];
  for (const link of note.outgoing) {
    const target = bySlug.get(link.slug);
    if (target) resolved.push(toRef(target));
    else ghostSlugs.push(link.slug);
  }
  return { resolved, ghosts: ghostSlugs };
}

/** Tags ordered by frequency, then alphabetically. */
export function getAllTags(): { tag: string; count: number }[] {
  return [...getCorpus().tags.entries()]
    .map(([tag, refs]) => ({ tag, count: refs.length }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getNotesByTag(tag: string): NoteRef[] {
  return getCorpus().tags.get(tag.toLowerCase()) ?? [];
}

/** Unwritten notes, most-referenced first. Phase 2 draws these in the graph. */
export function getGhosts(): { slug: string; referencedBy: NoteRef[] }[] {
  return [...getCorpus().ghosts.entries()]
    .map(([slug, referencedBy]) => ({ slug, referencedBy }))
    .sort((a, b) => b.referencedBy.length - a.referencedBy.length || a.slug.localeCompare(b.slug));
}

/** slug → title, for the wikilink resolver. */
export function getTitleMap(): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  for (const note of getCorpus().notes) map.set(note.slug, note.frontmatter.title);
  return map;
}

export function getCorpusStats() {
  const notes = getPublishedNotes();
  const edges = notes.reduce(
    (sum, n) => sum + n.outgoing.filter((l) => getCorpus().bySlug.has(l.slug)).length,
    0,
  );
  return {
    notes: notes.length,
    edges,
    ghosts: getCorpus().ghosts.size,
    tags: getCorpus().tags.size,
    domains: new Set(notes.map((n) => n.domain)).size,
  };
}
