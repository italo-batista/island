import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/locales.ts";
import { formatPostDate } from "../../lib/blog/format.ts";
import type { Post } from "../../lib/blog/load.ts";
import type { Tags } from "../../lib/content/schemas.ts";
import { TagList } from "./TagList.tsx";

/** Title, date, reading time, tags, notices and the reserved audio slot (FR-019, FR-023, FR-025). */
export async function PostHeader({
  post,
  tags,
  locale,
}: {
  post: Post;
  tags: Tags;
  locale: Locale;
}) {
  const t = await getTranslations({ locale });
  return (
    <header className="pt-10">
      {post.isDraft && (
        <p
          data-draft
          className="mb-3 inline-block rounded border border-border px-2 py-0.5 text-xs uppercase"
        >
          {t("post.draft")}
        </p>
      )}
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
        <span aria-hidden="true"> · </span>
        <span>{t("post.readingTime", { minutes: post.readingMinutes })}</span>
      </p>
      <div className="mt-3">
        <TagList ids={post.tags} tags={tags} locale={locale} label={t("post.tags")} linked />
      </div>
      {post.translationStatus === "auto" && (
        <p data-auto-translation className="mt-4 text-sm text-muted italic">
          {t("post.autoTranslation")}
        </p>
      )}
      {/* Audio slot (Spec 005): renders nothing until the post has an audioUrl and a player exists. */}
    </header>
  );
}
