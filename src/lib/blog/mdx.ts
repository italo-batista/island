// Shared MDX plugin configuration for post pages (research R1, R3, R5).
import type { Element, ElementContent } from "hast";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { PluggableList } from "unified";

export const CODE_THEMES = { light: "github-light-high-contrast", dark: "github-dark" } as const;

function textOf(node: ElementContent | Element): string {
  if (node.type === "text") return node.value;
  if ("children" in node) return node.children.map((c) => textOf(c as ElementContent)).join("");
  return "";
}

/** `anchorLabel` is the localized "Link to section" prefix; each anchor gets a unique accessible name. */
export function mdxPlugins(anchorLabel: string): {
  remarkPlugins: PluggableList;
  rehypePlugins: PluggableList;
} {
  return {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
          test: ["h2", "h3", "h4"],
          properties: (node: Element) => ({
            className: ["heading-anchor"],
            ariaLabel: `${anchorLabel}: ${textOf(node).trim()}`,
          }),
          content: { type: "text", value: "#" },
        },
      ],
      [rehypePrettyCode, { theme: CODE_THEMES, keepBackground: false }],
    ],
  };
}
