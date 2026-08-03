import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NoteCardGrid } from "@/components/note-card";
import { getNotesByDomain } from "@/lib/content";
import { DOMAINS, DOMAIN_SLUGS, isDomain } from "@/lib/domains";

export const dynamicParams = false;

export function generateStaticParams() {
  return DOMAIN_SLUGS.map((domain) => ({ domain }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain } = await params;
  if (!isDomain(domain)) return {};
  return {
    title: DOMAINS[domain].label,
    description: DOMAINS[domain].blurb,
    alternates: { canonical: `/domain/${domain}` },
  };
}

export default async function DomainPage({ params }: { params: Promise<{ domain: string }> }) {
  const { domain } = await params;
  if (!isDomain(domain)) notFound();

  const meta = DOMAINS[domain];
  const notes = getNotesByDomain(domain);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="border-b border-line pb-8">
        <p className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full"
            style={{ backgroundColor: meta.color }}
          />
          Domain
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{meta.label}</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-dim">{meta.blurb}</p>
        <p className="mt-4 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
          {notes.length} {notes.length === 1 ? "note" : "notes"}
        </p>
      </header>

      <section className="py-10">
        <h2 className="sr-only">Notes in {meta.label}</h2>
        <NoteCardGrid notes={notes} showDomain={false} />
      </section>
    </div>
  );
}
