import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { remarkWikilink } from "@/lib/remark-wikilink";

const prettyCode: PrettyCodeOptions = {
  // Closest built-in to the palette in design.md §6; our CSS supplies the
  // surface colour, so the theme only contributes token hues.
  theme: "github-dark-default",
  keepBackground: false,
  defaultLang: { block: "text", inline: "text" },
};

type CompileOptions = NonNullable<MDXRemoteProps["options"]>;

export function mdxOptions(titles: ReadonlyMap<string, string>): CompileOptions {
  return {
    mdxOptions: {
      remarkPlugins: [remarkGfm, [remarkWikilink, { titles }]],
      rehypePlugins: [
        rehypeSlug,
        // "wrap" keeps the anchor inside the heading, so the heading text
        // itself is the link target and the `#` affordance is CSS-only.
        [
          rehypeAutolinkHeadings,
          { behavior: "wrap", properties: { className: ["heading-anchor"] } },
        ],
        [rehypePrettyCode, prettyCode],
      ],
    },
    // Frontmatter is parsed by the loader; the body handed to compileMDX
    // already has it stripped.
    parseFrontmatter: false,
  };
}
