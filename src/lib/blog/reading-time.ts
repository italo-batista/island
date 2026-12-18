// Reading time (data-model.md Post version.readingMinutes, research R7).

const WORDS_PER_MINUTE = 200;

/** Minutes to read an MDX body: code, JSX tags, URLs and markup do not count; minimum 1. */
export function readingMinutes(body: string): number {
  const prose = body
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, " ") // fenced code
    .replace(/`[^`\n]*`/g, " ") // inline code
    .replace(/<\/?[A-Za-z][^>]*>/g, " ") // JSX / HTML tags
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
    .replace(/https?:\/\/\S+/g, " ") // bare URLs
    .replace(/[#>*_~|-]/g, " ");
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
