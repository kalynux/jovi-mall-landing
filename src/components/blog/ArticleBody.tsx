/**
 * Renders an article body — the block array from `blog.types.ts`.
 *
 * One `switch` with a case per block type, and TypeScript's exhaustiveness
 * check on the discriminated union means adding a block type to the content
 * model without rendering it is a compile error rather than a blank space on a
 * published page.
 *
 * Read mode first. The body sits on plain paper (no ruled lines behind running
 * text), in Plus Jakarta at a 68ch measure; Archivo is kept for the section
 * headings and the pen for list numbers, and the world's materials appear only
 * where a block is a different kind of thing from prose: a callout is a carbon
 * slip in its tint, a mid-article call to action is a swatch of the cover, and
 * a divider is a perforation. All of it is styled in carbon-blog.css (`.cbj-*`).
 *
 * The measure is capped on the prose elements rather than on the container, so
 * a callout, an image or a CTA can run to the column's width while the running
 * text stays at a readable line length.
 */
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import FaqList from "@/components/marketing/FaqList";
import type { Block } from "@/lib/blog/blog.types";
import { cn } from "@/lib/utils";
import RichText from "./RichText";

/* ─── Callout tones ───────────────────────────────────────────────────────── */

type Tone = "note" | "tip" | "warning";

function CalloutIcon({ tone }: { tone: Tone }) {
  return (
    <svg
      className="cbj-callout__icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7.5" />
      {tone === "warning" ? (
        <>
          <path d="M10 6.5v4" />
          <path d="M10 13.5h.01" />
        </>
      ) : (
        <>
          <path d="M10 9.5v4" />
          <path d="M10 6.5h.01" />
        </>
      )}
    </svg>
  );
}

/* ─── Blocks ──────────────────────────────────────────────────────────────── */

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    /**
     * `scroll-margin-top` (in the CSS) clears the fixed navbar. Without it,
     * following a table-of-contents link or an anchor from a shared URL parks
     * the heading underneath the header and the reader lands mid-paragraph.
     */
    case "heading": {
      const Heading = block.level === 2 ? "h2" : "h3";
      return (
        <Heading
          id={block.id}
          className={block.level === 2 ? "cb-display cbj-h2" : "cbj-h3"}
        >
          {block.text}
        </Heading>
      );
    }

    case "paragraph":
      return (
        <p className="cbj-p">
          <RichText nodes={block.text} />
        </p>
      );

    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={cn("cbj-list-prose", block.ordered ? "cbj-ol" : "cbj-ul")}>
          {block.items.map((item, i) => (
            <li key={i}>
              <RichText nodes={item} />
            </li>
          ))}
        </List>
      );
    }

    case "quote":
      return (
        <figure className="cbj-quote">
          <blockquote>{block.text}</blockquote>
          {block.attribution && (
            <figcaption className="cb-print">{block.attribution}</figcaption>
          )}
        </figure>
      );

    case "callout":
      return (
        <aside className={cn("cbj-callout", `cbj-callout--${block.tone}`)}>
          <CalloutIcon tone={block.tone} />
          <div className="min-w-0">
            {block.title && <p className="cb-print cbj-callout__title">{block.title}</p>}
            <div className="cbj-callout__text">
              <RichText nodes={block.text} />
            </div>
          </div>
        </aside>
      );

    case "image":
      return (
        <figure className="cbj-figure">
          {/* Plain <img>: next.config carries no remote host for the CDN the
              article images live on. width/height reserve the box. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.url}
            alt={block.alt}
            width={block.width}
            height={block.height}
            loading="lazy"
            decoding="async"
          />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );

    /**
     * Mid-article CTA. A swatch of the cover rather than a paragraph, because a
     * reader skimming should be able to tell at a glance that this is the
     * advert and skip it — a CTA disguised as prose costs more trust than the
     * clicks it buys.
     */
    case "cta":
      return (
        <div className="cb-cloth cbj-cta">
          <p className="cb-display cbj-cta__title">{block.title}</p>
          <p className="cbj-cta__body">{block.body}</p>
          <Link href={block.href} className="cb-btn cb-btn--paper cbj-cta__btn">
            {block.label}
            <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      );

    /**
     * Reuses the FAQ accordion from the marketing pages — native `<details>`,
     * so the answers are in the HTML and work without JavaScript. The detail
     * page separately lifts these into FAQPage structured data.
     */
    case "faq":
      return (
        <div className="cbj-faq">
          <FaqList
            items={block.items.map((item, i) => ({
              id: `faq-${i}`,
              question: item.question,
              answer: item.answer,
            }))}
          />
        </div>
      );

    case "divider":
      return <hr className="cbj-hr" />;
  }
}

export default function ArticleBody({ body }: { body: Block[] }) {
  return (
    <div className="cbj-body">
      {body.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
