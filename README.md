# Synapse

A personal AI-research knowledge base. Notes in MDX, linked into a knowledge
graph, readable on their own.

**Phase 1 — the corpus and the reading experience — is implemented.** The graph
(phase 2) and the retrieval-augmented assistant (phase 3) are not yet.

Comments throughout the source cite sections of a design document (`design.md`
§3, §6, and so on) that is kept out of this repository. The references are left
in place because they record *why* a decision was made; everything needed to run
and extend the project is below.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build; fails on type errors or bad frontmatter
npm start        # serve the production build
npm run typecheck
```

> The committed lockfile is npm's. `pnpm` was the intended package manager but
> could not be installed on the machine this was built on (corepack lacks write
> access to the Node install directory). Scripts are identical either way.

## Writing a note

Create a file under `content/<domain>/<slug>.mdx`. The directory sets the note's
domain; the filename sets its slug and therefore its URL (`/n/<slug>`). Neither
is repeated in frontmatter.

```yaml
---
title: "Chunking Strategies for Retrieval"
summary: "One or two sentences. This is the graph tooltip, the search body,
          and the OpenGraph description."
type: technique # concept | technique | tool | paper | benchmark | experiment | post
status: growing # seed | growing | evergreen
created: 2026-03-14
updated: 2026-07-02
tags: [rag, preprocessing]
difficulty: 2 # optional: 1 intro, 3 assumes fluency
confidence: medium # optional: high | medium | low
sources: # optional
  - title: "Late Chunking (Günther et al.)"
    url: "https://arxiv.org/abs/2409.04701"
draft: false # optional: keeps a note routable but out of indexes and sitemap
---
```

Frontmatter is validated with Zod at load time. Anything invalid — a missing
`type`, an unknown key, `2026-02-30` — **fails the build** with the file path and
the offending field. That is deliberate: a broken note should break CI, not
render a broken page.

Blog posts live in `content/blog/` and may be named `YYYY-MM-DD-slug.mdx`. The
date prefix is stripped from the slug, so the URL stays `/n/slug` and wikilinks
stay readable.

### Linking

`[[some-slug]]` links to another note; `[[some-slug|other words]]` sets the link
text. Links to notes that don't exist yet are **not errors** — they render as
dashed, non-navigable ghosts and are collected on the landing page under
"referenced but unwritten". That list is the writing queue.

Backlinks are computed by inverting the link map. Nothing is hand-maintained.
Wikilinks inside code spans and fenced blocks are left alone.

## Layout

```
content/<domain>/*.mdx     the corpus — the only thing you edit routinely
src/lib/content.ts         loader: parse, validate, derive slugs, invert links
src/lib/frontmatter.ts     the Zod contract
src/lib/wikilinks.ts       the wikilink pattern (extraction side)
src/lib/remark-wikilink.ts the wikilink pattern (rendering side)
src/lib/domains.ts         domains, node types, statuses — one source of truth
src/app/globals.css        design tokens and prose styles
```

`src/lib/domains.ts` and the `@theme` block in `globals.css` both carry the
domain colours: one feeds JS, the other feeds CSS. Change both together.

## Configuration

```
NEXT_PUBLIC_SITE_URL=https://example.com   # metadataBase, OG URLs, canonicals, sitemap
```

The site origin resolves in this order:

1. `NEXT_PUBLIC_SITE_URL` — set this once a custom domain exists.
2. `VERCEL_PROJECT_PRODUCTION_URL` — injected by Vercel at build time. Nothing
   needs configuring for a Vercel deploy to emit correct absolute URLs.
3. `http://localhost:3000` for development.

Step 2 uses the *production* domain rather than `VERCEL_URL`, so preview
deployments still emit canonicals and sitemap entries pointing at production
instead of advertising themselves to crawlers.

## Deploying

Vercel auto-detects the framework; no `vercel.json` is needed. Import the
repository and deploy. Set `NEXT_PUBLIC_SITE_URL` only when a custom domain is
attached.
