import { describe, expect, it } from "vitest";
import { buildRss, cdata, escapeXml, postBodyToHtml, rfc822 } from "../../src/lib/blog/rss.ts";

const SITE = "https://italohmb.dev";
const channel = {
  title: "Ítalo Batista — Blog",
  link: `${SITE}/pt/blog`,
  description: "Textos & ideias",
  language: "pt-BR",
  selfUrl: `${SITE}/pt/rss.xml`,
};

describe("RSS builder (data-model.md Feed)", () => {
  it("escapes XML and keeps CDATA safe", () => {
    expect(escapeXml(`a & b <c> "d" 'e'`)).toBe("a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos;");
    expect(cdata("x]]>y")).toBe("<![CDATA[x]]]]><![CDATA[>y]]>");
  });

  it("formats RFC 822 dates", () => {
    expect(rfc822("2026-12-18")).toBe("Fri, 18 Dec 2026 00:00:00 GMT");
  });

  it("writes channel and items newest first with full content", () => {
    const xml = buildRss(channel, [
      {
        title: "B & C",
        link: `${SITE}/pt/blog/b`,
        date: "2026-12-18",
        description: "Resumo",
        html: "<p>Corpo</p>",
        categories: ["Dados"],
      },
      {
        title: "A",
        link: `${SITE}/pt/blog/a`,
        date: "2025-01-01",
        description: "R",
        html: "<p>x</p>",
        categories: [],
      },
    ]);
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
    expect(xml).toContain("<title>Ítalo Batista — Blog</title>");
    expect(xml).toContain("<description>Textos &amp; ideias</description>");
    expect(xml).toContain(
      '<atom:link href="https://italohmb.dev/pt/rss.xml" rel="self" type="application/rss+xml"/>',
    );
    expect(xml).toContain("<lastBuildDate>Fri, 18 Dec 2026 00:00:00 GMT</lastBuildDate>");
    expect(xml).toContain("<title>B &amp; C</title>");
    expect(xml).toContain('<guid isPermaLink="true">https://italohmb.dev/pt/blog/b</guid>');
    expect(xml).toContain("<category>Dados</category>");
    expect(xml).toContain("<content:encoded><![CDATA[<p>Corpo</p>]]></content:encoded>");
    expect(xml.indexOf("/pt/blog/b")).toBeLessThan(xml.indexOf("/pt/blog/a"));
  });

  it("is a valid empty channel with zero items (no-posts edge case)", () => {
    const xml = buildRss(channel, []);
    expect(xml).toContain("<channel>");
    expect(xml).not.toContain("<item>");
    expect(xml).not.toContain("lastBuildDate");
  });
});

describe("post body → feed HTML", () => {
  const body = `Intro with [a link](/pt/about) and [anchor](#sec).

## Sec

![Alt text](/blog/x/img.png)

\`\`\`ts
const a = 1 < 2;
\`\`\`

<Callout kind="note">Hidden</Callout>
`;
  const html = postBodyToHtml(body, SITE, `${SITE}/pt/blog/x`);

  it("makes links, anchors and images absolute", () => {
    expect(html).toContain('href="https://italohmb.dev/pt/about"');
    expect(html).toContain('href="https://italohmb.dev/pt/blog/x#sec"');
    expect(html).toContain('src="https://italohmb.dev/blog/x/img.png" alt="Alt text"');
  });

  it("keeps code as plain pre/code and drops JSX components", () => {
    expect(html).toContain('<pre><code class="language-ts">const a = 1 &#x3C; 2;');
    expect(html).not.toContain("Callout");
    expect(html).not.toContain("Hidden");
  });
});
