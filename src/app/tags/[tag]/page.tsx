import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getAllTags, getNotesByTag } from "@/lib/content";
import { DOMAINS } from "@/lib/domains";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `#${decoded}`,
    description: `Notes tagged ${decoded}.`,
    alternates: { canonical: `/tags/${tag}` },
  };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag).toLowerCase();
  const notes = getNotesByTag(decoded);
  if (notes.length === 0) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="border-b border-line pb-8">
        <p className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim">Tag</p>
        <h1 className="mt-3 font-mono text-3xl font-semibold tracking-tight">
          <span className="text-text-dim">#</span>
          {decoded}
        </h1>
        <p className="mt-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
          {notes.length} {notes.length === 1 ? "note" : "notes"}
        </p>
      </header>

      <ul className="divide-y divide-line">
        {notes.map((note) => (
          <li key={note.slug}>
            <Link href={note.href} className="group flex flex-col gap-1 py-5">
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: DOMAINS[note.domain].color }}
                />
                <span className="font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
                  {DOMAINS[note.domain].label}
                </span>
              </span>
              <span className="text-base font-medium group-hover:text-signal">{note.title}</span>
              <span className="text-sm leading-relaxed text-text-dim">{note.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
