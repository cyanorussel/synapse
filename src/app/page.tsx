import Link from "next/link";

import { NoteCardGrid } from "@/components/note-card";
import { getAllTags, getCorpusStats, getGhosts, getNotesByDomain, getPublishedNotes } from "@/lib/content";
import { DOMAINS, DOMAIN_SLUGS } from "@/lib/domains";
import { siteConfig } from "@/lib/site";
import { TagPill } from "@/components/badges";

export default function HomePage() {
  const stats = getCorpusStats();
  const recent = getPublishedNotes().slice(0, 6);
  const ghosts = getGhosts().slice(0, 8);
  const tags = getAllTags().slice(0, 12);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="relative border-b border-line py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="hud-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <p className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-signal">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-4 max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          Everything I learn about building with language models, written down once and linked
          together.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-text-dim">
          Retrieval, orchestration, inference, protocols, evaluation, and AI security — as notes
          rather than posts. Each one is a page you can read on its own and a node in a graph you
          can navigate. Nothing here is finished; the maturity of every note is stated on it.
        </p>

        <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[0.6875rem] tracking-wide uppercase">
          {[
            { label: "Notes", value: stats.notes },
            { label: "Links", value: stats.edges },
            { label: "Domains", value: stats.domains },
            { label: "Unwritten", value: stats.ghosts },
          ].map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <dt className="text-text-dim">{stat.label}</dt>
              <dd className="text-lg text-text tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Domains */}
      <section aria-labelledby="domains-heading" className="border-b border-line py-12">
        <h2
          id="domains-heading"
          className="mb-6 font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim"
        >
          Domains
        </h2>
        <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {DOMAIN_SLUGS.map((domain) => {
            const count = getNotesByDomain(domain).length;
            return (
              <li key={domain} className="bg-bg">
                <Link
                  href={domain === "blog" ? "/blog" : `/domain/${domain}`}
                  className="group flex h-full flex-col gap-1.5 p-4 transition-colors duration-150 hover:bg-surface"
                >
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: DOMAINS[domain].color }}
                    />
                    <span className="text-sm font-medium group-hover:text-signal">
                      {DOMAINS[domain].label}
                    </span>
                    <span className="ml-auto font-mono text-[0.6875rem] text-text-dim tabular-nums">
                      {count}
                    </span>
                  </span>
                  <span className="text-xs leading-relaxed text-text-dim">
                    {DOMAINS[domain].blurb}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Recent */}
      <section aria-labelledby="recent-heading" className="border-b border-line py-12">
        <h2
          id="recent-heading"
          className="mb-6 font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim"
        >
          Recently updated
        </h2>
        <NoteCardGrid notes={recent} />
      </section>

      {/* Tags */}
      {tags.length > 0 && (
        <section aria-labelledby="tags-heading" className="border-b border-line py-12">
          <h2
            id="tags-heading"
            className="mb-6 font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim"
          >
            Tags
          </h2>
          <ul className="flex flex-wrap gap-2">
            {tags.map(({ tag, count }) => (
              <li key={tag}>
                <TagPill tag={tag} count={count} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Ghosts — the to-do list, in public */}
      {ghosts.length > 0 && (
        <section aria-labelledby="ghosts-heading" className="py-12">
          <h2
            id="ghosts-heading"
            className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim"
          >
            Referenced but unwritten
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-dim">
            Notes that existing notes link to, but which don&rsquo;t exist yet. Leaving them visible
            is the point — this is the queue.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {ghosts.map(({ slug, referencedBy }) => (
              <li
                key={slug}
                className="rounded border border-dashed border-line px-2.5 py-1 font-mono text-xs text-text-dim"
                title={`Referenced by: ${referencedBy.map((r) => r.title).join(", ")}`}
              >
                {slug}
                <span className="ml-1.5 text-text-dim tabular-nums">{referencedBy.length}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
