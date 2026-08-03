import Link from "next/link";

import { getGhosts } from "@/lib/content";

export default function NotFound() {
  const ghosts = getGhosts().slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-(--container-prose)">
        <p className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-warn">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">No note here</h1>
        <p className="mt-4 leading-relaxed text-text-dim">
          Either this note has never existed, or it was renamed. Slugs are meant to be stable, so
          the first is more likely than the second.
        </p>

        {ghosts.length > 0 && (
          <>
            <h2 className="mt-10 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
              Referenced but unwritten
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ghosts.map(({ slug }) => (
                <li
                  key={slug}
                  className="rounded border border-dashed border-line px-2.5 py-1 font-mono text-xs text-text-dim"
                >
                  {slug}
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-10">
          <Link
            href="/"
            className="font-mono text-sm text-signal underline decoration-signal/45 underline-offset-4 hover:decoration-signal"
          >
            ← Back to the index
          </Link>
        </p>
      </div>
    </div>
  );
}
