import type { Metadata } from "next";
import Link from "next/link";

import { StatusPip } from "@/components/badges";
import { getNotesByDomain } from "@/lib/content";
import { DOMAINS } from "@/lib/domains";

export const metadata: Metadata = {
  title: "Blog",
  description: DOMAINS.blog.blurb,
  alternates: { canonical: "/blog" },
};

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogPage() {
  // Posts are dated things: order by when they were written, not last touched.
  const posts = getNotesByDomain("blog").sort((a, b) =>
    b.frontmatter.created.localeCompare(a.frontmatter.created),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="border-b border-line pb-8">
        <p className="font-mono text-[0.6875rem] tracking-[0.2em] uppercase text-text-dim">
          Dated
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Blog</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-dim">
          Posts, in the order they were written. Everything else on this site is a note that gets
          revised; these are snapshots of what I thought on a particular day.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="py-10 text-sm text-text-dim">No posts yet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={post.href} className="group flex flex-col gap-2 py-6 sm:flex-row sm:gap-8">
                <time
                  dateTime={post.frontmatter.created}
                  className="shrink-0 pt-1 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim sm:w-28"
                >
                  {formatDate(post.frontmatter.created)}
                </time>
                <div className="min-w-0">
                  <h2 className="text-lg leading-snug font-medium group-hover:text-signal">
                    {post.frontmatter.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-dim">
                    {post.frontmatter.summary}
                  </p>
                  <div className="mt-2.5">
                    <StatusPip status={post.frontmatter.status} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
