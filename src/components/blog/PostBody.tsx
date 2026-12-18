import { evaluate } from "@mdx-js/mdx";
import Image from "next/image";
import { join } from "node:path";
import * as runtime from "react/jsx-runtime";
import sharp from "sharp";
import { mdxPlugins } from "../../lib/blog/mdx.ts";

/** Post images live in public/blog/<slug>/; size is read at build time to avoid layout shift (research R6). */
async function PostImage({ src, alt }: { src?: string; alt?: string }) {
  if (!src) return null;
  const { width, height } = await sharp(join(process.cwd(), "public", src)).metadata();
  return (
    <Image
      src={src}
      alt={alt ?? ""}
      width={width ?? 1200}
      height={height ?? 675}
      sizes="(max-width: 720px) 100vw, 672px"
      className="rounded-md border border-border"
    />
  );
}

/** Compiles and renders the MDX body at build time (research R1); no code runs per request. */
export async function PostBody({ body, anchorLabel }: { body: string; anchorLabel: string }) {
  const { default: Content } = await evaluate(body, { ...runtime, ...mdxPlugins(anchorLabel) });
  return (
    <div
      className="prose max-w-none prose-headings:scroll-mt-6 prose-pre:rounded-md"
      data-post-body
    >
      <Content components={{ img: PostImage }} />
    </div>
  );
}
