import type { Metadata } from "next";
import Link from "next/link";

import { getCorpusStats } from "@/lib/content";
import { NODE_TYPES, NODE_TYPE_SLUGS, STATUSES } from "@/lib/domains";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `How ${siteConfig.name} is built, and how to read it.`,
  alternates: { canonical: "/about" },
};

const STACK: { label: string; value: string }[] = [
  { label: "Framework", value: "Next.js (App Router), React Server Components" },
  { label: "Styling", value: "Tailwind CSS v4, CSS-first theme tokens" },
  { label: "Content", value: "MDX files in git — no CMS, no in-browser editor" },
  { label: "Links", value: "Wikilinks resolved at build time; backlinks derived by inversion" },
  { label: "Search", value: "Local index, fetched once, queried in the browser" },
  { label: "Hosting", value: "Static pages, prerendered at build" },
];

export default function AboutPage() {
  const stats = getCorpusStats();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-(--container-prose)">
        <header className="border-b border-line pb-8">
          <p className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim">
            Colophon
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">About {siteConfig.name}</h1>
        </header>

        <div className="prose mt-10">
          <p>
            This is {siteConfig.author}&rsquo;s working memory for building with language models,
            kept in public. Retrieval, orchestration, inference, protocols, evaluation, and AI
            security — written down once as a note, linked to whatever it relates to, and left
            where it can be found again.
          </p>
          <p>
            It is not a blog with a tag cloud bolted on. A note is a unit of understanding: it has a
            stable URL, a stated maturity, and edges to other notes. The intent is that a question I
            answered in March is still answerable in September, by me or by anyone else.
          </p>

          <h2>How to read a note</h2>
          <p>
            Every note declares three things in its metadata row, and they are meant to be taken
            literally:
          </p>
          <ul>
            {(Object.keys(STATUSES) as (keyof typeof STATUSES)[]).map((status) => (
              <li key={status}>
                <strong>{STATUSES[status].label}</strong> — {STATUSES[status].blurb}
              </li>
            ))}
          </ul>
          <p>
            A note also carries a <em>type</em>, which is what it is rather than what it is about:{" "}
            {NODE_TYPE_SLUGS.map((type, i) => (
              <span key={type}>
                {i > 0 && ", "}
                <code>{NODE_TYPES[type].label.toLowerCase()}</code>
              </span>
            ))}
            . Types become node shapes once the graph exists.
          </p>
          <p>
            Some links are dashed and don&rsquo;t go anywhere. Those point at notes that
            don&rsquo;t exist yet. They stay visible on purpose — the gaps are the most useful thing
            a knowledge base can show you about itself, and hiding them would make the corpus look
            more complete than it is.
          </p>

          <h2>How it is built</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
            {STACK.map((row) => (
              <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
                  {row.label}
                </dt>
                <dd className="text-text-dim">{row.value}</dd>
              </div>
            ))}
          </dl>

          <h2>Where it is going</h2>
          <p>
            Two surfaces are still being built on top of this corpus: a navigable knowledge graph,
            and an assistant that answers questions from these notes and cites the sentences it
            used. Both are additive. The notes are the substrate, and they have to be worth reading
            on their own first — if the graph and the assistant were removed tomorrow, this should
            still be a site worth landing on.
          </p>

          <h2>Corrections</h2>
          <p>
            Notes marked <strong>seed</strong> or <strong>low confidence</strong> are stating that
            they may be wrong. If one of them is, I would rather know. The content lives in a git
            repository; the honest answer is usually a diff.
          </p>
        </div>

        <p className="mt-10 border-t border-line pt-6 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
          {stats.notes} notes · {stats.edges} links · {stats.ghosts} unwritten · {stats.tags} tags ·{" "}
          <Link href="/" className="hover:text-text">
            Back to index
          </Link>
        </p>
      </div>
    </div>
  );
}
