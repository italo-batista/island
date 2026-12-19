// Build-time environment for the blog (contracts/scripts.md, research R9–R11).
// Read only during the build or prerender, so no code runs per request.
import { dirname, join } from "node:path";

/** Posts folder, relative to the repository root. Tests point it to `tests/fixtures/posts`. */
export function postsDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.ISLAND_POSTS_DIR?.trim() || "content/posts";
}

/** The tags list sits next to the posts folder: `content/tags.json`, `tests/fixtures/tags.json`. */
export function tagsFile(env: NodeJS.ProcessEnv = process.env): string {
  return join(dirname(postsDir(env)), "tags.json");
}

/** Drafts are shown (with a badge) on Vercel previews and in `next dev`, never in production or CI. */
export function showDrafts(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV === "preview" || env.NODE_ENV === "development";
}

/** True only for builds that run on Vercel (enables Web Analytics). */
export function isVercel(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL === "1";
}

/** Preview deployments must not be indexed. */
export function isPreview(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV === "preview";
}
