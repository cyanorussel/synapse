import { visit } from "unist-util-visit";

import { WIKILINK_PATTERN, normaliseSlug } from "@/lib/wikilinks";

/**
 * Rewrites `[[slug]]` / `[[slug|label]]` in text nodes into a `<WikiLink>` JSX
 * element, which `mdxComponents` renders as either an internal link or a ghost.
 *
 * Emitting JSX rather than a plain mdast `link` keeps one component in charge
 * of both states — and leaves somewhere obvious to hang hover previews later.
 *
 * Only `text` nodes are visited, so wikilinks inside inline code or fenced code
 * are left alone by construction. This mirrors `blankCode` in wikilinks.ts.
 */

// Minimal structural types. The real ones live across mdast / mdast-util-mdx-jsx;
// pulling both in for four fields is not worth the dependency.
interface TextNode {
  type: "text";
  value: string;
}

interface JsxAttribute {
  type: "mdxJsxAttribute";
  name: string;
  value: string;
}

interface JsxTextElement {
  type: "mdxJsxTextElement";
  name: string;
  attributes: JsxAttribute[];
  children: never[];
}

type InlineNode = TextNode | JsxTextElement;

interface Parent {
  type: string;
  children: unknown[];
}

export interface WikilinkOptions {
  /** slug → title for every note that exists. Anything else becomes a ghost. */
  titles: ReadonlyMap<string, string>;
}

function attr(name: string, value: string): JsxAttribute {
  return { type: "mdxJsxAttribute", name, value };
}

export function remarkWikilink(options: WikilinkOptions) {
  const { titles } = options;

  return function transformer(tree: Parent): void {
    visit(tree, "text", (node: TextNode, index: number | undefined, parent: Parent | undefined) => {
      if (!parent || index === undefined) return;
      // Don't rewrite inside an existing link — nested anchors are invalid HTML.
      if (parent.type === "link" || parent.type === "linkReference") return;

      WIKILINK_PATTERN.lastIndex = 0;
      if (!WIKILINK_PATTERN.test(node.value)) return;
      WIKILINK_PATTERN.lastIndex = 0;

      const replacement: InlineNode[] = [];
      let cursor = 0;

      for (const match of node.value.matchAll(WIKILINK_PATTERN)) {
        const start = match.index;
        if (start > cursor) {
          replacement.push({ type: "text", value: node.value.slice(cursor, start) });
        }

        const slug = normaliseSlug(match[1] ?? "");
        const title = titles.get(slug);
        replacement.push({
          type: "mdxJsxTextElement",
          name: "WikiLink",
          attributes: [
            attr("slug", slug),
            attr("label", match[2] ?? title ?? slug),
            attr("exists", title === undefined ? "false" : "true"),
          ],
          children: [],
        });

        cursor = start + match[0].length;
      }

      if (cursor < node.value.length) {
        replacement.push({ type: "text", value: node.value.slice(cursor) });
      }

      parent.children.splice(index, 1, ...replacement);
      // Skip past what we just inserted.
      return index + replacement.length;
    });
  };
}
