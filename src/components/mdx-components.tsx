import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

import { WikiLink } from "@/components/wiki-link";

function Anchor({ href = "", children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("#") || href.startsWith("mailto:")) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span aria-hidden="true" className="ml-0.5 text-[0.85em] text-text-dim">
        ↗
      </span>
    </a>
  );
}

/**
 * Components available to every note. Keep this small: MDX is here so a note
 * can embed something the prose can't express, not so notes become React.
 */
export const mdxComponents = {
  a: Anchor,
  WikiLink,
} as const;
