/**
 * The Carbon Book, for the standalone marketing pages.
 *
 * The home page is one object: an order written once from a WhatsApp chat and
 * kept, as a carbon copy, by everyone it involves (components/home, and its
 * world in carbon-book.css). These are the same materials cut into the parts a
 * document page needs: a cloth cover, chapters on ruled paper, ledgers for
 * anything that happens in order, slips for forms and notes, an index for the
 * cross-references and a back cover to close on. A role page is printed on that
 * party's own tinted copy (`party`), so every accent on it is one ink.
 *
 * All server components, like the rest of the marketing kit: every word is in
 * the served HTML. The only islands are the role buttons and the write-in
 * wrapper (`InkReveal`), which hides nothing until script, motion preference
 * and scroll position all agree.
 *
 * The older `parts.tsx` exports stay as they were because the blog still
 * renders them.
 */
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { CtaRole } from "@/lib/auth/useRoleCta";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import WiMallMark from "@/components/brand/WiMallMark.generated";
import InkReveal from "./InkReveal";
import "./carbon-marketing.css";
import { keepWhole } from "./keepWhole";

export { keepWhole };

export type Party = "customer" | "vendor" | "agency" | "agent";

/** `--i`, the stagger index the write-in reads. */
const at = (i: number): CSSProperties => ({ ["--i" as string]: i });

/* ─── The page ────────────────────────────────────────────────────────────── */

/** The book itself: the red margin rule and every token live on this element. */
export function CarbonPage({ party, children }: { party?: Party; children: ReactNode }) {
  return <div className={cn("cb mk", party && `mk--${party}`)}>{children}</div>;
}

/**
 * A heading with its close written in the highlight ink, the way the home
 * page's cover sets "conversation.". Two sentences: the second is highlighted.
 * One sentence: its last word, or last two when the last is short ("site web").
 * The words themselves are the catalogue's; only the emphasis is decided here.
 */
export function inkTitle(title: string): ReactNode {
  const text = title.trim();
  const sentences = text.match(/^(.+?[.!?。؟])\s+(\S.*)$/u);
  if (sentences) {
    return (
      <>
        {keepWhole(sentences[1])} <em className="cb-hl">{keepWhole(sentences[2])}</em>
      </>
    );
  }
  const words = text.split(/\s+/);
  if (words.length < 2) return text;
  const take = words.length > 2 && words[words.length - 1].replace(/[.!?]$/, "").length < 4 ? 2 : 1;
  return (
    <>
      {keepWhole(words.slice(0, -take).join(" "))} <em className="cb-hl">{keepWhole(words.slice(-take).join(" "))}</em>
    </>
  );
}

/* ─── The cover ───────────────────────────────────────────────────────────── */

/**
 * The page's cover, on the cloth. `cb-top-cloth` runs the cloth up under the
 * fixed navbar and turns the navbar light while unscrolled (carbon-book.css).
 *
 * The entrance is CSS-only (`data-play` is set from the start), because the
 * cover is the page's largest paint and must not wait on hydration.
 */
export function Cover({
  title,
  lead,
  crumbs,
  actions,
  aside,
  after,
}: {
  title: string;
  lead: string;
  crumbs?: ReactNode;
  actions?: ReactNode;
  /** The page's object on the end side: a party's copy, a contents slip, a label. */
  aside?: ReactNode;
  /** Below the actions, still in the text column. */
  after?: ReactNode;
}) {
  return (
    <section className="cb-cloth cb-top-cloth mk-cover" aria-labelledby="page-title">
      <div className={cn("cb-wrap mk-cover__grid", aside && "mk-cover__grid--aside")} data-play="true">
        <div className="mk-cover__text">
          {crumbs}
          <h1 id="page-title" className="cb-display mk-cover__title cb-rise">
            {inkTitle(title)}
          </h1>
          <p className="mk-cover__lead cb-rise" style={at(1)}>
            {lead}
          </p>
          {actions && (
            <div className="cta-row mk-cover__actions cb-rise" style={at(2)}>
              {actions}
            </div>
          )}
          {after}
        </div>
        {aside && (
          <div className="mk-cover__aside cb-rise" style={at(2)}>
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * A party's copy of the order, for a role page's cover: the tinted sheet with
 * its tab, three ruled entries, what that party keeps, and the stamp its step
 * in the ledger earns. All of it is the home page's own catalogue.
 */
export function PartyCopy({
  party,
  tab,
  lines,
  keepsLabel,
  keeps,
  stamp,
}: {
  party: Party;
  tab: string;
  lines: { title: string; body?: string }[];
  keepsLabel: string;
  keeps: string;
  stamp: string;
}) {
  return (
    <div className={`cb-sheet cb-sheet--${party} mk-copy`}>
      <span className="cb-tab cb-print">
        <i className="cb-swatch" aria-hidden="true" />
        {tab}
      </span>
      <ul className="cb-ruled mk-copy__lines">
        {lines.map((line) => (
          <li key={line.title}>
            <strong>{line.title}</strong>
            {line.body ? <span>{line.body}</span> : null}
          </li>
        ))}
      </ul>
      <p className="cb-copy__keeps">
        <span className="cb-print">{keepsLabel}</span>
        <span className="cb-pen">{keeps}</span>
      </p>
      <span className="mk-copy__stamp" aria-hidden="true">
        <span className="cb-stamp is-landing">{stamp}</span>
      </span>
    </div>
  );
}

/** A white slip on the cover listing where each part of the page starts. */
export function Contents({
  label,
  items,
}: {
  label: string;
  items: { id: string; label: string; count?: number }[];
}) {
  return (
    <nav aria-label={label} className="cb-sheet mk-contents">
      <p className="cb-print mk-contents__label">{label}</p>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>
              <span>{item.label}</span>
              <span className="mk-dots" aria-hidden="true" />
              {typeof item.count === "number" ? (
                <span className="cb-num mk-contents__count">{item.count}</span>
              ) : (
                <ArrowRight className="cb-arrow mk-contents__arrow" aria-hidden="true" />
              )}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ─── Chapters ────────────────────────────────────────────────────────────── */

/**
 * One part of the page.
 *
 * `paper` (the default) is ruled paper; consecutive paper chapters are ruled
 * off from each other with a double line, the way a ledger closes a page.
 * `cloth` sets a chapter back on the cover, for the one object a page is built
 * around. `party` reprints just this chapter on a party's tinted copy (the
 * pricing page's three role sections).
 *
 * `split` keeps the heading on the start side while the chapter is read
 * (desktop only); `stack` puts it above.
 */
export function Chapter({
  id,
  title,
  lead,
  children,
  tone = "paper",
  layout = "stack",
  party,
  className,
}: {
  id?: string;
  title?: string;
  lead?: ReactNode;
  children: ReactNode;
  tone?: "paper" | "cloth";
  layout?: "stack" | "split";
  party?: Party;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "mk-chapter",
        tone === "paper" ? "cb-paper" : "cb-cloth",
        party && `mk--${party}`,
        className
      )}
    >
      <div className={cn("cb-wrap", layout === "split" && "mk-split")}>
        {(title || lead) && (
          <header className="mk-chapter__head">
            {title && (
              <h2 id={headingId} className="cb-display mk-h">
                {keepWhole(title)}
              </h2>
            )}
            {lead && <p className="cb-lede">{lead}</p>}
          </header>
        )}
        <div className={cn(title || lead ? "mk-chapter__body" : undefined)}>{children}</div>
      </div>
    </section>
  );
}

/** Body copy. The first paragraph can be set as the chapter's opening line. */
export function Prose({ paragraphs, lead = false }: { paragraphs: string[]; lead?: boolean }) {
  return (
    <div className={cn("mk-prose", lead && "mk-prose--lead")}>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}

/** "See the plans →": the quiet onward link, a pen underline. */
export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p className="mk-more">
      <Link href={href} className="cb-link">
        {children}
        <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
      </Link>
    </p>
  );
}

/* ─── Ledgers, lists and entries ──────────────────────────────────────────── */

/**
 * Anything that happens in order, as cash-book entries: a pen numeral, what
 * happened, and the detail. `sheet` lays it on a white sheet (for a chapter on
 * the cloth); otherwise, from desktop width, the numerals hang in the margin
 * outside the red rule, the way a ledger is numbered.
 */
export function Ledger({
  steps,
  sheet = false,
  hang = false,
}: {
  steps: { title: string; body: string }[];
  sheet?: boolean;
  hang?: boolean;
}) {
  return (
    <InkReveal
      as="ol"
      className={cn("mk-ledger", sheet && "cb-sheet mk-ledger--sheet", hang && !sheet && "mk-ledger--hang")}
    >
      {steps.map((step, i) => (
        <li key={step.title} className="mk-ledger__row">
          <span className="cb-pen mk-ledger__n cb-rise" style={at(i)} aria-hidden="true">
            {i + 1}
          </span>
          <h3 className="mk-ledger__title cb-w" style={at(i)}>
            {step.title}
          </h3>
          <p className="mk-ledger__body cb-w" style={at(i)}>
            {step.body}
          </p>
        </li>
      ))}
    </InkReveal>
  );
}

/** A ballpoint tick, drawn rather than typed. */
function Tick() {
  return (
    <svg className="mk-tick" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 13.2c1.9 1 3.6 2.9 4.9 5.6C11.2 12.4 15.4 7.1 20.8 3.6"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A checked-off list: what is included, what you can ask, how we work. */
export function Ticks({ items, columns = 1 }: { items: string[]; columns?: 1 | 2 }) {
  return (
    <ul className={cn("mk-ticks", columns === 2 && "mk-ticks--2")}>
      {items.map((item) => (
        <li key={item}>
          <Tick />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A slip with empty boxes: what you need before you start, left for the reader
 * to tick. `children` is the slip's fine print (the agreement sentence).
 */
export function Requirements({ items, children }: { items: string[]; children?: ReactNode }) {
  return (
    <div className="cb-sheet mk-slip mk-slip--perf">
      <ul className="mk-boxes">
        {items.map((item) => (
          <li key={item}>
            <span className="mk-box" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {children && <div className="mk-slip__fine">{children}</div>}
    </div>
  );
}

/** Named entries: a condensed printed term and what it means. */
export function Entries({
  items,
  columns = 1,
}: {
  items: { title: string; body: ReactNode; extra?: ReactNode }[];
  columns?: 1 | 2;
}) {
  return (
    <dl className={cn("mk-entries", columns === 2 && "mk-entries--2")}>
      {items.map((item) => (
        <div key={item.title}>
          <dt className="cb-display">{item.title}</dt>
          <dd>{item.body}</dd>
          {item.extra && <dd className="mk-entries__extra">{item.extra}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** A note slipped into the book, in pen: a caveat the reader should not miss. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="cb-sheet mk-note">
      <p className="cb-pen">{children}</p>
    </aside>
  );
}

/** A ruled table with printed column heads; numbers set in the receipt's mono. */
export function LedgerTable({
  caption,
  head,
  rows,
  pen = [],
  num = [],
}: {
  caption: string;
  head: string[];
  rows: string[][];
  /** Column indexes written in pen. */
  pen?: number[];
  /** Column indexes set as figures. */
  num?: number[];
}) {
  return (
    <div className="mk-table-wrap">
      <table className="mk-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th key={cell} scope="col" className={cn("cb-print", num.includes(i) && "mk-table__num")}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    pen.includes(i) && "cb-pen mk-table__pen",
                    num.includes(i) && "cb-num mk-table__num"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Cross-references and the back cover ─────────────────────────────────── */

/**
 * "Keep reading", as a book's index: each page by name, a dotted leader, and
 * the line that says why it is worth the turn. These links are how the pages
 * rank, so they stay real anchors in the HTML.
 */
export function SeeAlso({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string; body: string }[];
}) {
  return (
    <Chapter id="keep-reading" title={title} className="mk-seealso">
      <ul className="mk-index">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="mk-index__link">
              <span className="cb-display mk-index__label">{link.label}</span>
              <span className="mk-dots" aria-hidden="true" />
              <ArrowRight className="cb-arrow mk-index__arrow" aria-hidden="true" />
            </Link>
            <p className="mk-index__body">{link.body}</p>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

/**
 * An action that may leave the site. The customer CTA is a `wa.me` link, which
 * the locale-prefixing `Link` must not touch and which should not replace the
 * page being read.
 */
export function CtaLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/**
 * The back cover: the page closes the way the home page does, on the deep
 * cloth with the brand mark pressed blind into it, one action and the fine
 * print. `primaryRole` makes the action the signed-in-aware role button; its
 * server output is still a link to `primary.href`.
 */
export function BackCover({
  title,
  body,
  primary,
  primaryRole,
  secondary,
  finePrint,
}: {
  title: string;
  body: string;
  primary: { href: string; label: string };
  primaryRole?: CtaRole;
  secondary?: { href: string; label: string };
  finePrint?: string;
}) {
  return (
    <section className="cb-cloth cb-cloth--deep cb-section cb-cover mk-close" aria-labelledby="close-title">
      <WiMallMark className="cb-cover__emblem" />
      <InkReveal className="cb-wrap relative">
        <h2 id="close-title" className="cb-display mk-close__title cb-rise">
          {inkTitle(title)}
        </h2>
        <p className="cb-cover__sub cb-rise" style={at(1)}>
          {body}
        </p>
        <div className="cb-cover__actions cb-rise" style={at(2)}>
          {primaryRole ? (
            <RoleCtaButton
              role={primaryRole}
              fallbackLabel={primary.label}
              variant="ink"
              size="md"
              showArrow
              className="mk-btn-paper"
            />
          ) : (
            <CtaLink href={primary.href} className="cb-btn cb-btn--paper">
              {primary.label}
              <ArrowRight className="cb-arrow h-5 w-5" aria-hidden="true" />
            </CtaLink>
          )}
          {secondary && (
            <CtaLink href={secondary.href} className="cb-link">
              {secondary.label}
              <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
            </CtaLink>
          )}
        </div>
        {finePrint && <p className="cb-cover__fine">{finePrint}</p>}
      </InkReveal>
    </section>
  );
}
