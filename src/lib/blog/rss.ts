// RSS 2.0 feeds with the full post (research R8, data-model.md "Feed", FR-027).
import type { Element, Root as HastRoot } from "hast";
import type { Root as MdastRoot, RootContent } from "mdast";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

const MDX_NODES = new Set([
  "mdxJsxFlowElement",
  "mdxJsxTextElement",
  "mdxjsEsm",
  "mdxFlowExpression",
  "mdxTextExpression",
]);

/** Feed readers cannot run components: drop JSX, imports and expressions. */
function removeMdx() {
  const strip = (node: { children?: RootContent[] }) => {
    if (!node.children) return;
    node.children = node.children.filter((c) => !MDX_NODES.has(c.type));
    for (const c of node.children) strip(c as { children?: RootContent[] });
  };
  return (tree: MdastRoot) => strip(tree);
}

/** Feed readers have no base URL: make links, anchors and images absolute. */
function absoluteUrls(siteUrl: string, postUrl: string) {
  const fix = (value: unknown) => {
    if (typeof value !== "string") return value;
    if (value.startsWith("#")) return `${postUrl}${value}`;
    if (value.startsWith("/")) return `${siteUrl}${value}`;
    return value;
  };
  const walk = (node: HastRoot | Element) => {
    for (const child of node.children) {
      if (child.type !== "element") continue;
      if (child.tagName === "a") child.properties.href = fix(child.properties.href) as string;
      if (child.tagName === "img") child.properties.src = fix(child.properties.src) as string;
      walk(child);
    }
  };
  return (tree: HastRoot) => walk(tree);
}

/** MDX body → plain HTML (no highlighting, no site CSS needed). */
export function postBodyToHtml(body: string, siteUrl: string, postUrl: string): string {
  return String(
    unified()
      .use(remarkParse)
      .use(remarkMdx)
      .use(remarkGfm)
      .use(removeMdx)
      .use(remarkRehype)
      .use(absoluteUrls, siteUrl, postUrl)
      .use(rehypeStringify)
      .processSync(body),
  );
}

export type FeedChannel = {
  title: string;
  link: string;
  description: string;
  language: string;
  selfUrl: string;
};
export type FeedItem = {
  title: string;
  link: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  html: string;
  categories: string[];
};

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** CDATA cannot contain "]]>": split it across two sections. */
export function cdata(text: string): string {
  return `<![CDATA[${text.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;
}

/** RFC 822 date at midnight UTC. */
export function rfc822(date: string): string {
  return new Date(`${date}T00:00:00Z`).toUTCString();
}

/** Items must be newest first; the newest date is the channel's lastBuildDate. */
export function buildRss(channel: FeedChannel, items: FeedItem[]): string {
  const e = escapeXml;
  const last = items[0] ? `\n    <lastBuildDate>${rfc822(items[0].date)}</lastBuildDate>` : "";
  const body = items
    .map(
      (i) => `    <item>
      <title>${e(i.title)}</title>
      <link>${e(i.link)}</link>
      <guid isPermaLink="true">${e(i.link)}</guid>
      <pubDate>${rfc822(i.date)}</pubDate>
      <description>${e(i.description)}</description>
${i.categories.map((c) => `      <category>${e(c)}</category>\n`).join("")}      <content:encoded>${cdata(i.html)}</content:encoded>
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${e(channel.title)}</title>
    <link>${e(channel.link)}</link>
    <description>${e(channel.description)}</description>
    <language>${e(channel.language)}</language>
    <atom:link href="${e(channel.selfUrl)}" rel="self" type="application/rss+xml"/>${last}
${body}
  </channel>
</rss>
`;
}
