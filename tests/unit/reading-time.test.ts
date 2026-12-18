import { describe, expect, it } from "vitest";
import { readingMinutes } from "../../src/lib/blog/reading-time.ts";

const words = (n: number) => Array.from({ length: n }, () => "palavra").join(" ");

describe("readingMinutes (research R7)", () => {
  it("is at least 1", () => expect(readingMinutes("")).toBe(1));
  it("rounds up at 200 words per minute", () => {
    expect(readingMinutes(words(200))).toBe(1);
    expect(readingMinutes(words(201))).toBe(2);
  });
  it("ignores fenced code, JSX tags and URLs", () => {
    const body = `${words(150)}\n\n\`\`\`ts\n${words(500)}\n\`\`\`\n\n<Note kind="x" />\nhttps://example.com/a/b`;
    expect(readingMinutes(body)).toBe(1);
  });
});
