import type { MetadataRoute } from "next";

import { getAllTags, getNotesByDomain, getPublishedNotes } from "@/lib/content";
import { DOMAIN_SLUGS } from "@/lib/domains";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const notes = getPublishedNotes();
  const newest = notes[0]?.frontmatter.updated;

  return [
    {
      url: `${base}/`,
      lastModified: newest,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/about`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/blog`,
      lastModified: getNotesByDomain("blog")[0]?.frontmatter.updated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...DOMAIN_SLUGS.filter((d) => d !== "blog").map((domain) => ({
      url: `${base}/domain/${domain}`,
      lastModified: getNotesByDomain(domain)[0]?.frontmatter.updated,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...notes.map((note) => ({
      url: `${base}${note.href}`,
      lastModified: note.frontmatter.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...getAllTags().map(({ tag }) => ({
      url: `${base}/tags/${encodeURIComponent(tag)}`,
      changeFrequency: "monthly" as const,
      priority: 0.2,
    })),
  ];
}
