import { DomainBadge, StatusPip, TypeBadge } from "@/components/badges";
import type { Note } from "@/lib/content";
import { CONFIDENCES, DIFFICULTY_LABELS, STATUSES } from "@/lib/domains";

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Divider() {
  return (
    <span aria-hidden="true" className="text-text-faint">
      /
    </span>
  );
}

export function NoteMeta({ note }: { note: Note }) {
  const { frontmatter: fm } = note;
  return (
    <dl className="flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-line py-3">
      <div className="flex items-center gap-3">
        <dt className="sr-only">Domain</dt>
        <dd>
          <DomainBadge domain={note.domain} />
        </dd>
        <Divider />
        <dt className="sr-only">Type</dt>
        <dd>
          <TypeBadge type={fm.type} />
        </dd>
        <Divider />
        <dt className="sr-only">Status</dt>
        <dd>
          <StatusPip status={fm.status} />
        </dd>
      </div>

      <div className="flex items-center gap-3">
        <Divider />
        <dt className="sr-only">Written</dt>
        <dd className="font-mono text-[0.6875rem] text-text-dim">
          <time dateTime={fm.created}>{formatDate(fm.created)}</time>
          {fm.updated !== fm.created && (
            <>
              <span aria-hidden="true" className="text-text-faint"> → </span>
              <time dateTime={fm.updated}>{formatDate(fm.updated)}</time>
            </>
          )}
        </dd>

        {fm.difficulty !== undefined && (
          <>
            <Divider />
            <dt className="sr-only">Difficulty</dt>
            <dd
              className="font-mono text-[0.6875rem] text-text-dim"
              title={DIFFICULTY_LABELS[fm.difficulty]}
            >
              <span aria-hidden="true">{"▮".repeat(fm.difficulty)}</span>
              <span aria-hidden="true" className="text-text-faint">
                {"▮".repeat(3 - fm.difficulty)}
              </span>
              <span className="sr-only">
                {DIFFICULTY_LABELS[fm.difficulty]} ({fm.difficulty} of 3)
              </span>
            </dd>
          </>
        )}

        <Divider />
        <dt className="sr-only">Length</dt>
        <dd className="font-mono text-[0.6875rem] text-text-dim">
          {note.wordCount.toLocaleString("en-GB")} words
        </dd>
      </div>
    </dl>
  );
}

/**
 * The honesty mechanism from design.md §3. A `seed` note or a `low`-confidence
 * note says so on the page, which is what makes it safe to publish a half-formed
 * thought — and publishing early is what makes the corpus grow.
 */
export function MaturityNotice({ note }: { note: Note }) {
  const { status, confidence } = note.frontmatter;
  const flagStatus = status === "seed";
  const flagConfidence = confidence !== undefined && confidence !== "high";
  if (!flagStatus && !flagConfidence) return null;

  const isLow = confidence === "low";
  const accent = flagStatus || isLow ? "var(--color-warn)" : "var(--color-text-dim)";

  const parts: string[] = [];
  if (flagStatus) parts.push(STATUSES.seed.blurb);
  if (flagConfidence) {
    parts.push(
      isLow
        ? "I am not confident this is right — read it as a hypothesis, not a conclusion."
        : "Moderately confident: the shape is right, some details may not be.",
    );
  }

  return (
    <aside
      className="flex gap-3 rounded-md border border-line bg-surface p-4 text-sm"
      style={{ borderInlineStartWidth: "2px", borderInlineStartColor: accent }}
    >
      <span aria-hidden="true" className="mt-px font-mono text-xs" style={{ color: accent }}>
        ▲
      </span>
      <div className="space-y-1">
        <p className="font-mono text-[0.6875rem] tracking-wide uppercase" style={{ color: accent }}>
          {flagStatus ? "Seed note" : `Confidence: ${confidence}`}
        </p>
        <p className="text-text-dim">{parts.join(" ")}</p>
      </div>
    </aside>
  );
}

export function ConfidenceLine({ confidence }: { confidence: (typeof CONFIDENCES)[number] }) {
  return (
    <span className="font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim">
      Confidence: {confidence}
    </span>
  );
}
