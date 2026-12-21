/**
 * An article as the blog's register records it, in the three sizes it needs.
 *
 * One component rather than three because the parts are identical and only the
 * arrangement differs — three components would drift the moment the meta line
 * or the category label changed.
 *
 *   default  — an entry in the register: the date written in pen, the title,
 *              the excerpt, the category's printed tab and the reading time,
 *              with the cover pasted in beside it once there is room. A row on
 *              ruled paper, not a card in a grid.
 *   featured — the top sheet, laid on the cloth cover of the index: a page in
 *              the category's carbon tint, cover first.
 *   compact  — a tear-off slip, for tight places.
 *
 * Mobile first throughout: an entry is one stacked column on a phone and only
 * gains its date and cover columns at `sm` and `lg` (carbon-blog.css).
 *
 * An async server component so it can read its own labels. It renders inside a
 * `setRequestLocale` subtree and takes its locale from the article itself, so a
 * card cannot be labelled in a different language from the article it points at.
 */
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { articlePath } from "@/lib/blog/blog.routes";
import type { ArticleSummary } from "@/lib/blog/blog.types";
import { cn } from "@/lib/utils";
import ArticleMeta, { ArticleDate } from "./ArticleMeta";
import CoverArt from "./CoverArt";

export type CardVariant = "default" | "featured" | "compact";

/**
 * The cover well.
 *
 * A real cover renders as a plain `<img>` rather than `next/image`: no remote
 * host is configured in `next.config.ts` for the CDN the covers live on, and
 * `width`/`height` are required by the content model precisely so this
 * reserves its space and does not shift the layout when it loads.
 */
function Cover({
  article,
  variant,
  className,
}: {
  article: ArticleSummary;
  variant: CardVariant;
  className?: string;
}) {
  return (
    <div className={cn("cbj-coverwell", className)}>
      {article.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- see the note above
        <img
          src={article.cover.url}
          alt={article.cover.alt}
          width={article.cover.width}
          height={article.cover.height}
          loading={variant === "featured" ? "eager" : "lazy"}
          decoding="async"
        />
      ) : (
        <CoverArt seed={article.id} variant={variant === "featured" ? "hero" : "card"} />
      )}
    </div>
  );
}

/** The category as a printed tab: the party's swatch and its name. */
export function CategoryMark({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("cbj-cat", className)}>
      <i className="cb-swatch" aria-hidden="true" />
      <span className="cb-print">{label}</span>
    </span>
  );
}

export default async function ArticleCard({
  article,
  variant = "default",
  /** `h2` inside a titled section, `h3` under a sub-heading. */
  headingLevel = "h3",
}: {
  article: ArticleSummary;
  variant?: CardVariant;
  headingLevel?: "h2" | "h3";
}) {
  const t = await getTranslations({ locale: article.locale, namespace: "pages.blog" });
  const Heading = headingLevel;

  const readingLabel = t("readTime", { minutes: article.readingMinutes });
  const href = articlePath(article.slug);

  /* ─── Compact: a tear-off slip ─────────────────────────────────────────── */
  if (variant === "compact") {
    return (
      <Link href={href} className={cn("cbj-slip", article.category.accent)}>
        <CategoryMark label={article.category.label} />
        <Heading className="cbj-slip__title">{article.title}</Heading>
        <ArticleMeta locale={article.locale} publishedAt={article.publishedAt} readingLabel={readingLabel} />
      </Link>
    );
  }

  /* ─── Featured: the top sheet on the cover ─────────────────────────────── */
  if (variant === "featured") {
    return (
      <Link href={href} className={cn("cb-sheet cbj-feature", article.category.accent)}>
        <Cover article={article} variant="featured" className="cbj-feature__cover" />
        <div className="cbj-feature__body">
          <CategoryMark label={article.category.label} />
          <Heading className="cb-display cbj-feature__title">{article.title}</Heading>
          <p className="cbj-feature__excerpt">{article.excerpt}</p>
          <div className="cbj-feature__foot">
            <ArticleMeta locale={article.locale} publishedAt={article.publishedAt} readingLabel={readingLabel} />
            <span aria-hidden="true" className="cbj-feature__more">
              {t("readArticle")}
              <ArrowRight className="cb-arrow h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  /* ─── Default: an entry in the register ────────────────────────────────── */
  return (
    <article className={cn("cbj-entry", article.category.accent)}>
      <div className="cbj-entry__date">
        <ArticleDate locale={article.locale} publishedAt={article.publishedAt} />
      </div>
      <div className="cbj-entry__body">
        <Heading className="cb-display cbj-entry__title">
          {/* The title is the link; its ::after stretches over the whole entry,
              so the row is one target without nesting a block in an anchor. */}
          <Link href={href} className="cbj-entry__link">
            {article.title}
          </Link>
        </Heading>
        {/* Clamped rather than truncated in the data, so the full excerpt is
            still in the HTML for the crawler and for a row that has room. */}
        <p className="cbj-entry__excerpt">{article.excerpt}</p>
        <div className="cbj-entry__meta">
          <CategoryMark label={article.category.label} />
          <span className="cb-print cbj-entry__read">{readingLabel}</span>
        </div>
      </div>
      <Cover article={article} variant="default" className="cbj-entry__cover" />
    </article>
  );
}
