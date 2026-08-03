"use client";

import { useEffect, useState } from "react";

import type { Heading } from "@/lib/content";

/**
 * Sidebar contents with an active-section indicator.
 *
 * The observer is the only reason this is a client component; it costs about a
 * kilobyte. If the user has reduced motion on, we still track position — the
 * highlight is a state indicator, not an animation.
 */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      // Bias the band to the upper third so the active item tracks what you're
      // reading rather than what's about to scroll off.
      { rootMargin: "-72px 0px -66% 0px", threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-labelledby="toc-heading" className="text-sm">
      <h2
        id="toc-heading"
        className="mb-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
      >
        Contents
      </h2>
      <ul className="space-y-1.5 border-l border-line">
        {headings.map((heading) => {
          const active = heading.id === activeId;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={active ? "location" : undefined}
                className={[
                  "-ml-px block border-l py-0.5 pr-2 leading-snug transition-colors duration-150",
                  heading.depth === 3 ? "pl-6" : "pl-3",
                  active
                    ? "border-signal text-text"
                    : "border-transparent text-text-dim hover:border-text-faint hover:text-text",
                ].join(" ")}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
