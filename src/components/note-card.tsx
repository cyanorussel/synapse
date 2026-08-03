import Link from "next/link";
import type { CSSProperties } from "react";

import { DomainBadge, StatusPip, TypeBadge } from "@/components/badges";
import type { Note } from "@/lib/content";
import { domainColor } from "@/lib/domains";

/**
 * The index unit — used by the landing page, domain indexes, tag pages, and
 * the graph's paired list view in phase 2. One component so those four surfaces
 * cannot drift apart.
 */
export function NoteCard({ note, showDomain = true }: { note: Note; showDomain?: boolean }) {
  const { frontmatter: fm } = note;
  return (
    <li className="group relative">
      <article
        className="relative h-full rounded-md border border-line bg-surface p-4 transition-colors duration-150 group-hover:border-text-faint focus-within:border-signal"
        style={{ "--domain": domainColor(note.domain) } as CSSProperties}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-3 left-0 w-px opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          style={{ backgroundColor: "var(--domain)" }}
        />
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {showDomain && <DomainBadge domain={note.domain} asLink={false} />}
          <TypeBadge type={fm.type} />
          <StatusPip status={fm.status} />
        </div>

        <h3 className="text-base leading-snug font-medium">
          <Link href={note.href} className="after:absolute after:inset-0 hover:text-signal">
            {fm.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-text-dim">{fm.summary}</p>
      </article>
    </li>
  );
}

export function NoteCardGrid({ notes, showDomain = true }: { notes: Note[]; showDomain?: boolean }) {
  if (notes.length === 0) {
    return <p className="text-sm text-text-dim">No notes here yet.</p>;
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {notes.map((note) => (
        <NoteCard key={note.slug} note={note} showDomain={showDomain} />
      ))}
    </ul>
  );
}
