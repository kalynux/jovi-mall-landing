import type { Block } from "@/lib/blog/blog.types";
import { cn } from "@/lib/utils";

/**
 * The in-article contents list, built from the body's level-2 headings.
 *
 * Level 3s are deliberately excluded. A two-level tree in a 250px rail wraps
 * every entry onto three lines and stops being scannable, which is the only
 * thing a contents list is for.
 *
 * Anchors point at authored heading ids (see the note in `blog.types.ts`), so a
 * link shared into the middle of an article keeps working when the headline is
 * edited or retranslated.
 *
 * Rendered twice — a `<details>` above the article on phones, a sticky rail
 * from `lg` — because the two placements are genuinely different components of
 * the reading experience. Only one is ever in the accessibility tree, since the
 * other is `display: none` rather than visually hidden.
 */

export function tocEntries(body: Block[]): { id: string; text: string }[] {
  return body
    .filter((block): block is Extract<Block, { type: "heading" }> => block.type === "heading")
    .filter((heading) => heading.level === 2)
    .map((heading) => ({ id: heading.id, text: heading.text }));
}

function TocLinks({ entries }: { entries: { id: string; text: string }[] }) {
  return (
    <ol className="cbj-toc__list">
      {entries.map((entry, i) => (
        <li key={entry.id}>
          <a href={`#${entry.id}`} className="cbj-toc__link">
            {/* The entry number in pen: the order is the reading order. */}
            <span aria-hidden="true" className="cb-pen cbj-toc__n">
              {i + 1}
            </span>
            <span>{entry.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function TableOfContents({
  entries,
  label,
  className,
}: {
  entries: { id: string; text: string }[];
  label: string;
  className?: string;
}) {
  // One heading is not a contents list, it is a heading.
  if (entries.length < 2) return null;

  return (
    <>
      {/* Phone and tablet: collapsed by default so it costs no vertical space
          above the first paragraph. Native <details>, so it works before
          hydration — same reasoning as the FAQ accordion. */}
      <details className={cn("cbj-toc cbj-toc--fold", className)}>
        <summary className="cbj-toc__summary">
          <span className="cb-print">{label}</span>
          <svg
            className="cbj-toc__mark"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M8 3v10M3 8h10" />
          </svg>
        </summary>
        <nav aria-label={label} className="cbj-toc__fold">
          <TocLinks entries={entries} />
        </nav>
      </details>

      {/* Desktop: a sticky rail. `top` clears the fixed navbar; the max-height
          and scroller keep a long list from running off the viewport. */}
      <nav aria-label={label} className={cn("cbj-toc cbj-toc--rail", className)}>
        <p className="cb-print cbj-toc__label">{label}</p>
        <TocLinks entries={entries} />
      </nav>
    </>
  );
}
