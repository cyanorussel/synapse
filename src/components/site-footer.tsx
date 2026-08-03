import Link from "next/link";

import { getCorpusStats } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  const stats = getCorpusStats();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 font-mono text-[0.6875rem] text-text-dim sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          {siteConfig.name} — {siteConfig.author}
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span>
            {stats.notes} notes<span aria-hidden="true" className="text-text-faint"> · </span>
            {stats.edges} links<span aria-hidden="true" className="text-text-faint"> · </span>
            {stats.ghosts} unwritten
          </span>
          <Link href="/about" className="transition-colors duration-150 hover:text-text">
            Colophon
          </Link>
        </p>
      </div>
      {/* Padding so the persistent command bar never covers the last line. */}
      <div aria-hidden="true" className="h-16" />
    </footer>
  );
}
