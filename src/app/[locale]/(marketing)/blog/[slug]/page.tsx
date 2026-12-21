import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ArticleBody from "@/components/blog/ArticleBody";
import { CategoryMark } from "@/components/blog/ArticleCard";
import ArticleMeta from "@/components/blog/ArticleMeta";
import AuthorCard, { AuthorByline } from "@/components/blog/AuthorCard";
import CoverArt from "@/components/blog/CoverArt";
import { ArticleRegister, BlogBackCover } from "@/components/blog/parts";
import ReadingProgress from "@/components/blog/ReadingProgress";
import ShareRow from "@/components/blog/ShareRow";
import TableOfContents, { tocEntries } from "@/components/blog/TableOfContents";
import "@/components/blog/carbon-blog.css";
import { blogPostingJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/seo/jsonld";
import { variantAlternates } from "@/lib/seo/alternates";
import { absoluteUrl } from "@/lib/site";
import { isLocale, localePath, type Locale } from "@/i18n/routing";
import { BLOG_ROOT, articlePath, categoryPath } from "@/lib/blog/blog.routes";
import { blogRobots } from "@/lib/blog/blog.seo";
import { categorySlugFor } from "@/lib/blog/blog.categories";
import { SHARE_IMAGES } from "@/lib/seo/share";
import {
  getAdjacentArticles,
  getArticle,
  getCategoryBySlug,
  getRelatedArticles,
  listArticleParams,
} from "@/lib/blog/blog.api";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

/**
 * Every (locale, slug) pair that exists at build time — and, because the pairs
 * include the parent's `locale`, *only* those.
 *
 * Returning `{ slug }` alone would let Next cross the slugs with all five
 * locales and prerender `/pt/blog/how-to-sell-on-whatsapp-without-a-website`,
 * an English article at a Portuguese URL. The article's translations are the
 * routes; there is no product of the two sets.
 */
export async function generateStaticParams() {
  return listArticleParams();
}

/**
 * An article published after the last deploy renders on first request and is
 * cached from then on.
 *
 * This was `false` while articles were a compile-time fixture, where an unknown
 * slug could only be a typo. With a CMS behind it that would mean an article
 * published at 10am 404s until someone deploys — so the enumeration above is
 * now a warm-start list, not the set of valid URLs.
 */
export const dynamicParams = true;

/** Matches the endpoint's own `max-age=300`. See BLOG_REVALIDATE_SECONDS. */
export const revalidate = 300;

/**
 * Resolves the article or leaves the route.
 *
 * A retired slug is a `404` carrying the current one, and an archived article
 * a `410` carrying its category — because the API can only redirect its own
 * URL, and the URL that needs the permanent redirect is this page. Both are
 * handled here rather than in the page body so that `generateMetadata` cannot
 * emit a canonical for an address the page is about to redirect away from.
 */
async function resolveOrRedirect(locale: Locale, slug: string) {
  const result = await getArticle(locale, slug);

  switch (result.status) {
    case "ok":
      return result.article;
    // The three cases below never fall through: permanentRedirect() and
    // notFound() both return `never`, which is why none of them needs a break.
    case "moved":
      // 308, and to the *localized* path — this article's other translations
      // keep their own slugs and are not affected.
      permanentRedirect(localePath(locale, articlePath(result.slug)));
    case "gone": {
      // A redirect to the hub keeps whatever inbound links the article had,
      // which a bare 410 would discard. `api-doc` allows either.
      //
      // But the hub 404s when it is empty in this locale — and an archived
      // article is often the last one in its category, which is exactly when
      // that happens. Redirecting there would turn a recoverable 410 into a
      // redirect to a 404, so an empty hub falls back to the blog index.
      const hubSlug = categorySlugFor(result.categoryKey);
      const hub = await getCategoryBySlug(locale, hubSlug);
      permanentRedirect(
        localePath(locale, hub && hub.count > 0 ? categoryPath(hubSlug) : BLOG_ROOT)
      );
    }
    default:
      notFound();
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const article = await resolveOrRedirect(locale, slug);

  return {
    title: article.metaTitle,
    description: article.excerpt,
    // Per-article rather than sitewide: this post exists in the languages it
    // has been translated into, not in all five.
    alternates: variantAlternates(locale, article.pathByLocale),
    robots: blogRobots(),
    authors: [{ name: article.author.name }],
    openGraph: {
      type: "article",
      title: article.metaTitle,
      description: article.excerpt,
      url: localePath(locale, articlePath(article.slug)),
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      authors: [article.author.name],
      section: article.category.label,
      // The article's own cover when it has one, the site card when it does
      // not. Omitting `images` here would leave the article with none at all:
      // `openGraph` REPLACES the layout's block rather than merging with it
      // (see lib/seo/share.ts), so a coverless article shared on WhatsApp was a
      // title on a blank rectangle.
      images: article.cover
        ? [{ url: article.cover.url, alt: article.cover.alt }]
        : SHARE_IMAGES,
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const article = await resolveOrRedirect(locale, slug);

  const t = await getTranslations({ locale, namespace: "pages" });
  const tb = await getTranslations({ locale, namespace: "pages.blog" });

  const [related, adjacent] = await Promise.all([
    getRelatedArticles(locale, article),
    getAdjacentArticles(locale, article),
  ]);

  const path = articlePath(article.slug);
  const url = absoluteUrl(localePath(locale, path));
  const entries = tocEntries(article.body);
  const readingLabel = tb("readTime", { minutes: article.readingMinutes });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.blog"), path: BLOG_ROOT },
    { name: article.category.label, path: categoryPath(article.category.slug) },
    { name: article.title, path },
  ];

  // Questions authored as `faq` blocks, lifted into structured data. These do
  // not collide with the site's FAQPage on /faq the way a role page quoting the
  // same three questions would — an article's questions are its own, asked
  // nowhere else on the site.
  const faqItems = article.body.flatMap((block) => (block.type === "faq" ? block.items : []));

  const shareLabels = {
    share: tb("share.label"),
    whatsapp: tb("share.whatsapp"),
    x: tb("share.x"),
    linkedin: tb("share.linkedin"),
    copy: tb("share.copy"),
    copied: tb("share.copied"),
  };

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          blogPostingJsonLd(locale, {
            path,
            title: article.title,
            excerpt: article.excerpt,
            publishedAt: article.publishedAt,
            updatedAt: article.updatedAt,
            wordCount: article.wordCount,
            section: article.category.label,
            author: article.author,
            cover: article.cover,
          }),
          ...(faqItems.length
            ? [
                faqPageJsonLd(
                  locale,
                  path,
                  faqItems.map((item) => ({ question: item.question, answer: item.answer }))
                ),
              ]
            : []),
        ]}
      />

      {/* The entry. The cover is the book's cloth with the headline on it; the
          article's own cover image is pasted in across the cloth's edge; the
          text is set on plain paper beside the contents rail; the page closes
          on the back cover. The category's carbon tint (its accent class)
          inks the tab, the slips and the stamp-coloured accents. */}
      <div className={`cb cbj cbj-article ${article.category.accent}`}>
        <ReadingProgress targetId="article-body" />

        {/* ─── Cover ──────────────────────────────────────────────────────── */}
        <header className="cb-cloth cb-top-cloth cbj-ahead">
          <div className="cb-wrap">
            <div className="cbj-crumbs">
              <Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} />
            </div>

            <Link href={categoryPath(article.category.slug)} className="cbj-cattab">
              <CategoryMark label={article.category.label} />
            </Link>

            <h1 className="cb-display cbj-ahead__title">{article.title}</h1>

            <p className="cbj-ahead__lede">{article.excerpt}</p>

            {/* Stacks on a phone; the byline and the share row sit on one line
                once there is room for both. */}
            <div className="cbj-ahead__meta">
              <div className="cbj-ahead__who">
                <AuthorByline author={article.author} />
                <ArticleMeta
                  locale={locale}
                  publishedAt={article.publishedAt}
                  readingLabel={readingLabel}
                />
              </div>
              <ShareRow url={url} title={article.title} labels={shareLabels} />
            </div>
          </div>
        </header>

        {/* ─── Cover image, pasted across the cloth's edge ────────────────── */}
        <div className="cb-wrap cbj-plate">
          <div className="cbj-plate__frame">
            {article.cover ? (
              // Plain <img>: next.config carries no remote host for the CDN the
              // covers live on. width/height reserve the box.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={article.cover.url}
                alt={article.cover.alt}
                width={article.cover.width}
                height={article.cover.height}
                fetchPriority="high"
              />
            ) : (
              <CoverArt seed={article.id} variant="hero" />
            )}
          </div>
        </div>

        {/* ─── Body + contents ────────────────────────────────────────────── */}
        <div className="cb-wrap cbj-read">
          {/* First in the DOM so the collapsed contents list sits above the
              article on a phone; `order` moves it into the rail from lg, where
              grid stretch gives the sticky child a column to stick inside. */}
          <div className="cbj-read__rail">
            <TableOfContents entries={entries} label={tb("tocLabel")} />
          </div>

          <div className="cbj-read__main">
            {/* The id ReadingProgress measures. */}
            <article id="article-body">
              <ArticleBody body={article.body} />
            </article>

            <div className="cbj-foot">
              <ShareRow url={url} title={article.title} labels={shareLabels} />
              <AuthorCard author={article.author} label={tb("authorLabel")} />
            </div>

            {/* Prev/next in this locale's reading order. Present only when
                there is one — an empty half would read as a broken link. */}
            {(adjacent.previous || adjacent.next) && (
              <nav aria-label={tb("moreArticles")} className="cbj-pager">
                {adjacent.previous ? (
                  <Link
                    href={articlePath(adjacent.previous.slug)}
                    className={`cbj-slip ${adjacent.previous.category.accent}`}
                  >
                    <span className="cb-print cbj-slip__dir">
                      <ArrowLeft className="cb-arrow h-4 w-4" aria-hidden="true" />
                      {tb("previous")}
                    </span>
                    <span className="cbj-slip__title">{adjacent.previous.title}</span>
                  </Link>
                ) : (
                  <span aria-hidden="true" className="cbj-pager__gap" />
                )}
                {adjacent.next && (
                  <Link
                    href={articlePath(adjacent.next.slug)}
                    className={`cbj-slip cbj-slip--next ${adjacent.next.category.accent}`}
                  >
                    <span className="cb-print cbj-slip__dir">
                      {tb("next")}
                      <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="cbj-slip__title">{adjacent.next.title}</span>
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="cb-paper cbj-section cbj-related" aria-labelledby="blog-related">
            <div className="cb-wrap">
              <h2 id="blog-related" className="cb-display cbj-sechead">
                {tb("related")}
              </h2>
              <ArticleRegister articles={related} />
            </div>
          </section>
        )}

        <BlogBackCover
          title={tb("cta.title")}
          body={tb("cta.body")}
          finePrint={tb("cta.finePrint")}
          primaryLabel={t("common.ctaVendor")}
          primaryRole="vendor"
          secondary={{ href: BLOG_ROOT, label: tb("backToBlog") }}
        />
      </div>
    </>
  );
}
