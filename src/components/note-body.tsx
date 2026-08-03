import { compileMDX } from "next-mdx-remote/rsc";

import { mdxComponents } from "@/components/mdx-components";
import { getTitleMap } from "@/lib/content";
import { mdxOptions } from "@/lib/mdx-options";

/**
 * Compiles one note's MDX on the server. Note pages are statically generated,
 * so this runs at build time and ships no JS.
 */
export async function NoteBody({ source }: { source: string }) {
  const { content } = await compileMDX({
    source,
    components: mdxComponents,
    options: mdxOptions(getTitleMap()),
  });

  return <div className="prose">{content}</div>;
}
