// Low-level reading of post files, shared by the loader and `content:check`.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";

// JSON schema: dates stay strings, so "2026-02-30" is rejected instead of silently becoming March 2.
const matterOptions = {
  engines: { yaml: (text: string) => yaml.load(text, { schema: yaml.JSON_SCHEMA }) as object },
};

export const POST_LOCALES = ["pt", "en"] as const;
export type PostLocale = (typeof POST_LOCALES)[number];

export type PostSource = {
  /** Path relative to the repository root, e.g. `content/posts/hello-world/pt.mdx`. */
  file: string;
  data: Record<string, unknown>;
  body: string;
};

/** Folder names under the posts directory (one per post); empty when the folder does not exist. */
export function listPostFolders(root: string, dir: string): string[] {
  const abs = join(root, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs)
    .filter((name) => !name.startsWith(".") && statSync(join(abs, name)).isDirectory())
    .sort();
}

/** Reads and splits one version; `null` when the file does not exist. */
export function readPostSource(
  root: string,
  dir: string,
  slug: string,
  locale: PostLocale,
): PostSource | null {
  const file = `${dir}/${slug}/${locale}.mdx`;
  const abs = join(root, file);
  if (!existsSync(abs)) return null;
  // Passing options also keeps gray-matter from returning a cached, shared result.
  const parsed = matter(readFileSync(abs, "utf8"), matterOptions);
  return { file, data: { ...parsed.data }, body: parsed.content.replace(/^\s*\n/, "") };
}
