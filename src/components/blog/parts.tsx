/**
 * The shared pieces of the blog's pages, in the Carbon Book's world.
 *
 * The blog is the book's journal: a cloth cover (the masthead) with the
 * register's thumb-index tabs along its bottom edge, then the register itself,
 * one entry per article on ruled paper, and the back cover to close. The
 * materials and type come from components/home/carbon-book.css; everything
 * blog-specific lives in ./carbon-blog.css, which the blog routes import.
 *
 * Server components throughout, apart from the role-aware button island the
 * back cover borrows: these pages exist to be read, and every word ships in the
 * HTML with no hydration in the path.
 */
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import WiMallMark from "@/components/brand/WiMallMark.generated";
import type { CtaRole } from "@/lib/auth/useRoleCta";
import { BLOG_ROOT, categoryPath } from "@/lib/blog/blog.routes";
import type { ArticleSummary, ResolvedCategory } from "@/lib/blog/blog.types";
import { cn } from "@/lib/utils";
import ArticleCard from "./ArticleCard";

/**
 * A heading with its last word in the cover's highlight, the way the home
 * page's headlines carry one word in canary (on paper, in cloth green). Split
 * on the last plain space, so it works the same in every locale, Arabic
 * included; a one-word heading is left plain rather than painted whole.
 */
export function InkLast({ text }: { text: string }) {
  const trimmed = text.trim();
  const at = trimmed.lastIndexOf(" ");
  if (at <= 0) return <>{trimmed}</>;
  return (
    <>
      {trimmed.slice(0, at)} <em className="cb-hl">{trimmed.slice(at + 1)}</em>
    </>
  );
}

/* ─── The cover (masthead) ────────────────────────────────────────────────── */

/**
 * Emerald cloth, first on the page: with `cb-top-cloth` the marketing navbar
 * turns light over it and the frame's top padding is dropped, so the cloth
 * runs up under the header (see carbon-book.css § Navbar on the cover).
 *
 * `tabs` hang from the cover's bottom edge, so a masthead that has them ends
 * flush with its tabs and the page below opens from the active one.
 */
export function BlogCover({
  title,
  lede,
  breadcrumbs,
  aside,
  tabs,
}: {
  title: string;
  lede: string;
  breadcrumbs?: ReactNode;
  aside?: ReactNode;
  tabs?: ReactNode;
}) {
  return (
    <header className={cn("cb-cloth cb-top-cloth cbj-mast", tabs ? "cbj-mast--tabs" : undefined)}>
      <div className="cb-wrap">
        {breadcrumbs && <div className="cbj-crumbs">{breadcrumbs}</div>}
        <div className={cn("cbj-mast__grid", aside ? "cbj-mast__grid--aside" : undefined)}>
          <div className="cbj-mast__copy">
            <h1 className="cb-display cbj-mast__title">
              <InkLast text={title} />
            </h1>
            <p className="cb-lede cbj-mast__lede">{lede}</p>
          </div>
          {aside && <div className="cbj-mast__aside">{aside}</div>}
        </div>
        {tabs}
      </div>
    </header>
  );
}

/* ─── The thumb index (category filter) ───────────────────────────────────── */

/**
 * The category filter, as a register's index tabs along the cover's edge.
 *
 * Real links to real URLs, not client-side filter state. A filter that lives in
 * `useState` produces one indexable page; these produce one per category, each
 * of which is a hub a search engine can rank and a reader can bookmark — which
 * is the entire reason category pages exist.
 *
 * Each tab is cut from its category's carbon tint, and the active one stands
 * taller and runs straight into the page below it, which is printed on the same
 * tint. Empty categories are dropped rather than rendered disabled: a tab that
 * leads to a page with nothing on it is worse than an absent tab.
 */
export function CategoryTabs({
  categories,
  activeSlug,
  allLabel,
}: {
  categories: ResolvedCategory[];
  /** Undefined on /blog itself, where "All" is the active tab. */
  activeSlug?: string;
  allLabel: string;
}) {
  return (
    // Scrolls sideways inside itself on a phone rather than wrapping into a
    // second row of tabs, which no register has.
    <div className="cbj-tabs">
      <ul>
        <li className="cbj-tab--all">
          <Link href={BLOG_ROOT} className="cbj-tab" aria-current={!activeSlug ? "page" : undefined}>
            {allLabel}
          </Link>
        </li>
        {categories
          .filter((category) => category.count > 0)
          .map((category) => {
            const active = category.slug === activeSlug;
            return (
              <li key={category.key} className={category.accent}>
                <Link
                  href={categoryPath(category.slug)}
                  className="cbj-tab"
                  aria-current={active ? "page" : undefined}
                >
                  <i className="cb-swatch" aria-hidden="true" />
                  {category.label}
                  <span className="cb-num cbj-tab__n">{category.count}</span>
                </Link>
              </li>
            );
          })}
      </ul>
    </div>
  );
}

/* ─── The register (article list) ─────────────────────────────────────────── */

/**
 * The page under the tabs. `accent` prints it on a category's carbon tint, so
 * the active tab and the page it opens are one sheet.
 */
export function RegisterPage({
  accent,
  labelledBy,
  children,
}: {
  accent?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("cb-paper cbj-register", accent)} aria-labelledby={labelledBy}>
      <div className="cb-wrap">{children}</div>
    </section>
  );
}

/** Entries, newest first, one ruled row each. */
export function ArticleRegister({
  articles,
  headingLevel = "h3",
}: {
  articles: ArticleSummary[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="cbj-list">
      {articles.map((article) => (
        <li key={article.id}>
          <ArticleCard article={article} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

/**
 * What a locale with no articles gets: a blank page of the register.
 *
 * A 404 would be wrong — /pt/blog is a real page that will have content — and
 * an empty list says nothing. This says which languages the blog exists in and
 * links to them, which is the only genuinely useful thing to offer someone who
 * arrived at an empty shelf.
 */
export function EmptyArticleList({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="cb-sheet cbj-blank">
      <h2 className="cb-display cbj-blank__title">{title}</h2>
      <p className="cbj-blank__body">{body}</p>
      {children && <div className="cbj-blank__links">{children}</div>}
    </div>
  );
}

/* ─── Keep reading ────────────────────────────────────────────────────────── */

/**
 * The related-pages block at the foot of the index. Not decoration: these
 * pages only rank if they link to each other. Ruled rows, not a card grid.
 */
export function KeepReading({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string; body: string }[];
}) {
  return (
    <section className="cb-paper cbj-section" aria-labelledby="blog-keep-reading">
      <div className="cb-wrap">
        <h2 id="blog-keep-reading" className="cb-display cbj-sechead">
          {title}
        </h2>
        <ul className="cbj-keep">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="cbj-keep__link">
                <span className="cbj-keep__label">{link.label}</span>
                <span className="cbj-keep__body">{link.body}</span>
                <ArrowRight className="cb-arrow cbj-keep__arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── The back cover ──────────────────────────────────────────────────────── */

/**
 * The close, on the deep cloth like the home page's back cover, with the
 * brand mark pressed blind into it from lg. The primary is
 * the role-aware island (a signed-in vendor gets their dashboard instead of a
 * registration form); its server output is still a link, so the CTA is in the
 * HTML a crawler sees.
 */
export function BlogBackCover({
  title,
  body,
  finePrint,
  primaryLabel,
  primaryRole,
  secondary,
}: {
  title: string;
  body: string;
  finePrint?: string;
  primaryLabel: string;
  primaryRole: CtaRole;
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="cb-cloth cb-cloth--deep cbj-back" aria-labelledby="blog-back-title">
      {/* Blind-stamped into the cloth, as on the home page's back cover. */}
      <WiMallMark className="cb-cover__emblem" />
      <div className="cb-wrap relative">
        <h2 id="blog-back-title" className="cb-display cbj-back__title">
          <InkLast text={title} />
        </h2>
        <p className="cbj-back__body">{body}</p>
        <div className="cbj-back__actions">
          <RoleCtaButton role={primaryRole} fallbackLabel={primaryLabel} variant="ink" size="md" showArrow />
          {secondary && (
            <Link href={secondary.href} className="cb-link">
              {secondary.label}
              <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        {finePrint && <p className="cbj-back__fine">{finePrint}</p>}
      </div>
    </section>
  );
}
