import Link from "next/link";

import { DOMAINS, NODE_TYPES, STATUSES, type Domain, type NodeType, type Status } from "@/lib/domains";

export function DomainBadge({ domain, asLink = true }: { domain: Domain; asLink?: boolean }) {
  const meta = DOMAINS[domain];
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </>
  );
  const className =
    "inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim transition-colors duration-150";

  if (!asLink) return <span className={className}>{inner}</span>;
  return (
    <Link href={`/domain/${domain}`} className={`${className} hover:text-text`}>
      {inner}
    </Link>
  );
}

export function TypeBadge({ type }: { type: NodeType }) {
  return (
    <span className="font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
      {NODE_TYPES[type].label}
    </span>
  );
}

export function TagPill({ tag, count }: { tag: string; count?: number }) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[0.6875rem] text-text-dim transition-colors duration-150 hover:border-signal/50 hover:text-text"
    >
      <span aria-hidden="true" className="text-text-faint">
        #
      </span>
      {tag}
      {count !== undefined && <span className="text-text-dim">{count}</span>}
    </Link>
  );
}

const STATUS_COLOR: Record<Status, string> = {
  seed: "var(--color-warn)",
  growing: "var(--color-signal)",
  evergreen: "var(--color-text-dim)",
};

export function StatusPip({ status }: { status: Status }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
      title={STATUSES[status].blurb}
    >
      <span
        aria-hidden="true"
        className="inline-block size-1.5 rotate-45"
        style={{ backgroundColor: STATUS_COLOR[status] }}
      />
      {STATUSES[status].label}
    </span>
  );
}
