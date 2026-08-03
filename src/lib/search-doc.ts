/**
 * Shape of one entry in `/search.json`. Shared by the route that emits it and
 * the palette that consumes it so the two cannot drift.
 */
export interface SearchDoc {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  domain: string;
  domainLabel: string;
  color: string;
  type: string;
  typeLabel: string;
  updated: string;
}
