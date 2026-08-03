import Link from "next/link";

/**
 * Rendered form of `[[slug]]`. Emitted by remarkWikilink, which resolves
 * existence at compile time and passes the answer down as a string attribute
 * (MDX JSX attributes from a remark plugin are strings unless you hand-build
 * an estree, which is not worth it for a boolean).
 *
 * A ghost is deliberately not a link: there is nothing to navigate to. It reads
 * as an unwritten reference — dashed, dimmed, and announced to screen readers.
 */
export function WikiLink({
  slug,
  label,
  exists,
}: {
  slug: string;
  label: string;
  exists: string;
}) {
  if (exists !== "true") {
    return (
      <span className="ghost-link" title={`No note yet: ${slug}`}>
        {label}
        <span className="sr-only"> (note not written yet)</span>
      </span>
    );
  }

  return (
    <Link href={`/n/${slug}`} data-wikilink={slug}>
      {label}
    </Link>
  );
}
