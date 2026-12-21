import { formatArticleDate, isoDate } from "@/lib/blog/blog.format";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * The date an entry was written, in the register's ballpoint.
 *
 * `<time datetime>` rather than a bare string so the machine-readable date is
 * in the markup beside the human one, matching the `datePublished` in the
 * article's structured data. The pen is an accent on a real text node, never
 * the only carrier of the date.
 */
export function ArticleDate({
  locale,
  publishedAt,
  className,
}: {
  locale: Locale;
  publishedAt: string;
  className?: string;
}) {
  return (
    <time dateTime={isoDate(publishedAt)} className={cn("cb-pen", className)}>
      {formatArticleDate(locale, publishedAt)}
    </time>
  );
}

/**
 * The date-and-length line under a headline: the date in pen, the reading
 * time printed beside it, the way a register's entry carries its date and its
 * folio.
 */
export default function ArticleMeta({
  locale,
  publishedAt,
  readingLabel,
  className,
}: {
  locale: Locale;
  publishedAt: string;
  /** Already interpolated — "6 min read" / "6 min de lecture". */
  readingLabel: string;
  className?: string;
}) {
  return (
    <div className={cn("cbj-meta", className)}>
      <ArticleDate locale={locale} publishedAt={publishedAt} className="cbj-meta__date" />
      <span className="cb-print cbj-meta__read">{readingLabel}</span>
    </div>
  );
}
