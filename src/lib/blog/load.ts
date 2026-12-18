// Posts loader (plan.md, data-model.md). Runs at build time only: every blog page is prerendered.
// Content is parsed with its schema, so invalid posts fail the build even if `content:check` was skipped.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import {
  PostFrontmatterEnSchema,
  PostFrontmatterPtSchema,
  TagsSchema,
  type Tags,
} from "../content/schemas.ts";
import { postsDir, showDrafts, tagsFile } from "./env.ts";
import { readingMinutes } from "./reading-time.ts";
import { listPostFolders, readPostSource, type PostLocale } from "./source.ts";

export type Post = {
  slug: string;
  locale: PostLocale;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  /** Tag identifiers (data-model.md Post version.tags). */
  tags: string[];
  published: boolean;
  translationStatus: "source" | "auto" | "reviewed";
  audioUrl?: string;
  body: string;
  /** Derived: data-model.md Post version.readingMinutes, .year, .month, .url, .isDraft */
  readingMinutes: number;
  year: number;
  month: number;
  url: string;
  isDraft: boolean;
  /** PT title, used as the stable tie-breaker in both languages (research R13). */
  sortTitle: string;
};

export type LoadOptions = { root?: string; dir?: string; includeDrafts?: boolean };

function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new Error(`${file}: ${details}`);
  }
  return result.data;
}

const cache = new Map<string, Post[]>();

/** All posts in both languages (drafts included), validated and sorted newest first. */
function loadAll(root: string, dir: string): Post[] {
  const key = `${root}::${dir}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const posts: Post[] = [];
  for (const slug of listPostFolders(root, dir)) {
    const pt = readPostSource(root, dir, slug, "pt");
    const en = readPostSource(root, dir, slug, "en");
    if (!pt || !en) {
      throw new Error(
        `${dir}/${slug}: missing ${pt ? "en" : "pt"}.mdx (every post needs PT and EN)`,
      );
    }
    const ptMeta = parseOrThrow(PostFrontmatterPtSchema, pt.data, pt.file);
    const enMeta = parseOrThrow(PostFrontmatterEnSchema, en.data, en.file);
    for (const [locale, meta, source] of [
      ["pt", ptMeta, pt],
      ["en", enMeta, en],
    ] as const) {
      const [year, month] = meta.date.split("-").map(Number) as [number, number];
      posts.push({
        slug,
        locale,
        title: meta.title,
        date: meta.date,
        summary: meta.summary,
        tags: meta.tags,
        published: meta.published,
        translationStatus: meta.translationStatus,
        audioUrl: meta.audioUrl,
        body: source.body,
        readingMinutes: readingMinutes(source.body),
        year,
        month,
        url: `/${locale}/blog/${slug}`,
        isDraft: !meta.published,
        sortTitle: ptMeta.title,
      });
    }
  }
  posts.sort(comparePosts);
  cache.set(key, posts);
  return posts;
}

/** Newest first; same day → PT title → slug (stable across builds). */
export function comparePosts(
  a: Pick<Post, "date" | "sortTitle" | "slug">,
  b: Pick<Post, "date" | "sortTitle" | "slug">,
): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  const byTitle = a.sortTitle.localeCompare(b.sortTitle, "pt");
  if (byTitle !== 0) return byTitle;
  return a.slug.localeCompare(b.slug);
}

function resolve(options: LoadOptions) {
  return {
    root: options.root ?? process.cwd(),
    dir: options.dir ?? postsDir(),
    includeDrafts: options.includeDrafts ?? showDrafts(),
  };
}

/** Visible posts of one language, newest first (drafts only where they are shown). */
export function getPosts(locale: PostLocale, options: LoadOptions = {}): Post[] {
  const { root, dir, includeDrafts } = resolve(options);
  return loadAll(root, dir).filter((p) => p.locale === locale && (includeDrafts || p.published));
}

/** Published posts only (RSS never includes drafts). */
export function getPublishedPosts(locale: PostLocale, options: LoadOptions = {}): Post[] {
  return getPosts(locale, { ...options, includeDrafts: false });
}

export function getPost(locale: PostLocale, slug: string, options: LoadOptions = {}): Post | null {
  return getPosts(locale, options).find((p) => p.slug === slug) ?? null;
}

export function getPostSlugs(options: LoadOptions = {}): string[] {
  return getPosts("pt", options).map((p) => p.slug);
}

/** Previous = older neighbor, next = newer neighbor, same language (FR-024). */
export function getNeighbors(
  locale: PostLocale,
  slug: string,
  options: LoadOptions = {},
): { previous: Post | null; next: Post | null } {
  const list = getPosts(locale, options);
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0) return { previous: null, next: null };
  return { previous: list[i + 1] ?? null, next: list[i - 1] ?? null };
}

/** Central tag list (data-model.md Tag); empty when the file is absent and there are no posts. */
export function getTags(options: LoadOptions = {}): Tags {
  const root = options.root ?? process.cwd();
  const file = options.dir ? join(options.dir, "..", "tags.json") : tagsFile();
  let raw: string;
  try {
    // Build-time read; keep Turbopack from tracing the whole project into the output.
    raw = readFileSync(join(/*turbopackIgnore: true*/ root, file), "utf8");
  } catch {
    return {};
  }
  return parseOrThrow(TagsSchema, JSON.parse(raw), file);
}

/** Label of a tag in a language; falls back to the identifier (content:check forbids unknown tags). */
export function tagLabel(tags: Tags, id: string, locale: PostLocale): string {
  return tags[id]?.[locale] ?? id;
}
