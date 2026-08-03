import { z } from "zod";

import { CONFIDENCES, NODE_TYPE_SLUGS, STATUSES } from "@/lib/domains";

/**
 * Frontmatter contract — design.md §3.
 *
 * `domain` and `slug` are deliberately absent: they are derived from the file's
 * directory and name. Repeating them in frontmatter creates a second source of
 * truth that will eventually disagree with the first.
 *
 * Validation failures throw, which fails the build. A note with a missing
 * `type` should break CI, not render a half-broken page.
 */

/**
 * Dates arrive as strings, because the loader parses YAML with the JSON schema
 * specifically to disable timestamp coercion. That matters: YAML's default
 * schema turns `2026-13-45` into a Date object by rolling the overflow forward
 * to 2027-02-14, and a validator that only sees the Date has no way to know
 * the author typed something impossible.
 *
 * A `z.date()` branch is kept so this still behaves if something upstream does
 * coerce, but the string path is the one that runs.
 */
const IsoDate = z.union([z.string(), z.date()]).transform((value, ctx) => {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    ctx.addIssue({ code: "custom", message: `expected an ISO date (YYYY-MM-DD), got "${text}"` });
    return z.NEVER;
  }
  // Round-trip, not just parse: Date.parse happily accepts 2026-02-30 and
  // silently hands back 2026-03-02.
  const ms = Date.parse(`${text}T00:00:00Z`);
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== text) {
    ctx.addIssue({ code: "custom", message: `"${text}" is not a real calendar date` });
    return z.NEVER;
  }
  return text;
});

const Source = z.object({
  title: z.string().min(1),
  url: z.url(),
});

export const frontmatterSchema = z
  .object({
    title: z.string().min(1, "title is required"),
    summary: z
      .string()
      .min(1, "summary is required — it is the graph tooltip, the search body, and the OG description")
      .transform((s) => s.replace(/\s+/g, " ").trim()),
    type: z.enum(NODE_TYPE_SLUGS),
    status: z.enum(Object.keys(STATUSES) as [keyof typeof STATUSES, ...(keyof typeof STATUSES)[]]),
    created: IsoDate,
    updated: IsoDate,
    tags: z.array(z.string().min(1)).default([]).transform((tags) =>
      [...new Set(tags.map((t) => t.trim().toLowerCase()))].sort(),
    ),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    sources: z.array(Source).default([]),
    confidence: z.enum(CONFIDENCES).optional(),
    /** Set on a note you want kept out of indexes and sitemaps but still routable. */
    draft: z.boolean().default(false),
  })
  .strict()
  .refine((fm) => fm.updated >= fm.created, {
    message: "`updated` is earlier than `created`",
    path: ["updated"],
  });

export type Frontmatter = z.infer<typeof frontmatterSchema>;

/** Formats a ZodError into something you can act on from a build log. */
export function formatFrontmatterError(filePath: string, error: z.ZodError): string {
  const lines = error.issues.map((issue) => {
    const at = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `  · ${at}: ${issue.message}`;
  });
  return [`Invalid frontmatter in ${filePath}:`, ...lines].join("\n");
}
