// npm run check:static — after `next build`, fail if any public page is not prerendered or if
// request-time middleware/proxy exists (FR-019b, constitution Principle I).
// Spec 002: also every published post page (same ISLAND_POSTS_DIR as the build) and both RSS feeds.
import { existsSync, readFileSync } from "node:fs";
import { getPostSlugs } from "../src/lib/blog/load.ts";

const posts = getPostSlugs({ includeDrafts: false }).flatMap((slug) => [
  `/pt/blog/${slug}`,
  `/en/blog/${slug}`,
]);
const EXPECTED = [
  "/",
  "/pt",
  "/en",
  "/pt/about",
  "/en/about",
  "/pt/blog",
  "/en/blog",
  "/pt/rss.xml",
  "/en/rss.xml",
  ...posts,
];
const problems: string[] = [];

for (const file of ["middleware.ts", "proxy.ts", "src/middleware.ts", "src/proxy.ts"]) {
  if (existsSync(file)) problems.push(`${file} exists: no code may run per request`);
}

const manifestPath = ".next/prerender-manifest.json";
if (!existsSync(manifestPath)) {
  problems.push(`${manifestPath} not found: run \`npm run build\` first`);
} else {
  const routes = Object.keys(JSON.parse(readFileSync(manifestPath, "utf8")).routes ?? {});
  for (const route of EXPECTED) {
    if (!routes.includes(route)) problems.push(`${route} is not prerendered`);
  }
}

const middlewareManifest = ".next/server/middleware-manifest.json";
if (existsSync(middlewareManifest)) {
  const m = JSON.parse(readFileSync(middlewareManifest, "utf8"));
  if (Object.keys(m.middleware ?? {}).length > 0) problems.push("the build contains middleware");
}

if (problems.length > 0) {
  console.error("Static check failed:");
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`Static check passed: ${EXPECTED.length} public routes prerendered, no middleware.`);
