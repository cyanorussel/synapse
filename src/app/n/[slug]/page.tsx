import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

import { DomainBadge, TagPill } from "@/components/badges";
import { NoteBody } from "@/components/note-body";
import { MaturityNotice, NoteMeta } from "@/components/note-meta";
import { TableOfContents } from "@/components/toc";
import { getBacklinks, getNote, getOutgoingRefs, getPublishedNotes } from "@/lib/content";
import { domainColor } from "@/lib/domains";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};

  const { frontmatter: fm } = note;
  return {
    title: fm.title,
    description: fm.summary,
    keywords: fm.tags,
    alternates: { canonical: note.href },
    openGraph: {
      type: "article",
      title: fm.title,
      description: fm.summary,
      url: note.href,
      publishedTime: fm.created,
      modifiedTime: fm.updated,
      tags: fm.tags,
    },
    twitter: { card: "summary_large_image", title: fm.title, description: fm.summary },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const { frontmatter: fm } = note;
  const backlinks = getBacklinks(note.slug);
  const outgoing = getOutgoingRefs(note);

  return (
    <div
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
      style={{ "--domain": domainColor(note.domain) } as CSSProperties}
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-12">
        <article className="min-w-0">
          <header className="mx-auto max-w-(--container-prose)">
            <DomainBadge domain={note.domain} />
            <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance">
              {fm.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-text-dim text-pretty">{fm.summary}</p>
            <div className="mt-6">
              <NoteMeta note={note} />
            </div>
            <div className="mt-6">
              <MaturityNotice note={note} />
            </div>
          </header>

          {/* Contents, inline on narrow screens where there is no sidebar. */}
          {note.headings.length > 1 && (
            <details className="mx-auto mt-8 max-w-(--container-prose) rounded-md border border-line bg-surface p-4 lg:hidden">
              <summary className="cursor-pointer font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
                Contents
              </summary>
              <ul className="mt-3 space-y-1.5 text-sm">
                {note.headings.map((heading) => (
                  <li key={heading.id} className={heading.depth === 3 ? "pl-4" : undefined}>
                    <a href={`#${heading.id}`} className="text-text-dim hover:text-text">
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="mx-auto mt-10 max-w-(--container-prose)">
            <NoteBody source={note.body} />
          </div>

          <footer className="mx-auto mt-16 max-w-(--container-prose) space-y-10">
            {fm.tags.length > 0 && (
              <section aria-labelledby="note-tags">
                <h2
                  id="note-tags"
                  className="mb-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
                >
                  Tags
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {fm.tags.map((tag) => (
                    <li key={tag}>
                      <TagPill tag={tag} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {fm.sources.length > 0 && (
              <section aria-labelledby="note-sources">
                <h2
                  id="note-sources"
                  className="mb-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
                >
                  Sources
                </h2>
                <ul className="space-y-2 text-sm">
                  {fm.sources.map((source) => (
                    <li key={source.url} className="flex gap-2">
                      <span aria-hidden="true" className="text-text-faint">
                        →
                      </span>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-signal underline decoration-signal/45 underline-offset-2 hover:decoration-signal"
                      >
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <LinkSection
              id="note-backlinks"
              heading="Linked from"
              empty="Nothing links here yet."
              refs={backlinks}
            />

            {outgoing.resolved.length > 0 && (
              <LinkSection
                id="note-outgoing"
                heading="Links to"
                empty=""
                refs={outgoing.resolved}
              />
            )}

            {outgoing.ghosts.length > 0 && (
              <section aria-labelledby="note-ghosts">
                <h2
                  id="note-ghosts"
                  className="mb-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
                >
                  Referenced, not yet written
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {outgoing.ghosts.map((ghost) => (
                    <li
                      key={ghost}
                      className="rounded border border-dashed border-line px-2.5 py-1 font-mono text-xs text-text-dim"
                    >
                      {ghost}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </footer>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pb-8">
            <TableOfContents headings={note.headings} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function LinkSection({
  id,
  heading,
  empty,
  refs,
}: {
  id: string;
  heading: string;
  empty: string;
  refs: { slug: string; title: string; summary: string; href: string }[];
}) {
  if (refs.length === 0 && !empty) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
        {heading}
      </h2>
      {refs.length === 0 ? (
        <p className="text-sm text-text-dim">{empty}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {refs.map((ref) => (
            <li key={ref.slug}>
              <Link href={ref.href} className="group block py-3">
                <span className="block text-sm font-medium group-hover:text-signal">
                  {ref.title}
                </span>
                <span className="mt-0.5 block line-clamp-2 text-xs leading-relaxed text-text-dim">
                  {ref.summary}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
