/**
 * Generated cover art for an article that has no image.
 *
 * The alternative was stock photography, and it is worth saying why it lost. A
 * generic photo of a smiling person holding a phone tells the reader nothing,
 * costs a network round-trip on the thin connections this product is built for,
 * and — if pulled from a placeholder service the way `catalog.mock.ts` does —
 * puts a third-party host in the critical path of the page's largest paint.
 *
 * This is an inline SVG: no request, no layout shift, no `remotePatterns` entry
 * in next.config. It draws a page of the register the blog is written in — the
 * category's carbon tint (`--sheet-bg`), its ruled lines and ink
 * (`--role-ink`), the red margin, a few entries in ballpoint and the outline of
 * the stamp the page earned — so a payments article and a delivery article are
 * visibly different without a second palette existing anywhere. The tokens come
 * from the `.cb` world (carbon-book.css + carbon-blog.css), with fallbacks for
 * a cover rendered outside it.
 *
 * The geometry is deterministic in the article's id, so a given article always
 * gets the same cover — on the index, on the category page, and in the related
 * row at the foot of another article. A random one would make the same article
 * look like three different articles.
 */

/**
 * djb2. Not cryptographic and does not need to be: the only requirement is that
 * the same string always produces the same number, and that similar strings
 * (`getting-paid`, `getting-paid-2`) land far apart.
 */
function hash(seed: string): number {
  let value = 5381;
  for (let i = 0; i < seed.length; i += 1) {
    value = (value * 33) ^ seed.charCodeAt(i);
  }
  return Math.abs(value);
}

/** A deterministic integer in [min, max] from the seed and a channel index. */
function pick(seed: string, channel: number, min: number, max: number): number {
  // djb2 of strings that differ only in a trailing digit lands on neighbouring
  // values, so the result is stirred (an xorshift-multiply finaliser) before
  // it is reduced: otherwise every ballpoint entry came out the same length.
  let value = hash(`${seed}:${channel}`) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b) >>> 0;
  value = (value ^ (value >>> 16)) >>> 0;
  return min + (value % (max - min + 1));
}

const SHEET = "var(--sheet-bg, #ffffff)";
const INK = "var(--role-ink, #066844)";
const PEN = "var(--ballpoint, #24358f)";
const MARGIN = "var(--margin, #d8503e)";

export default function CoverArt({
  seed,
  className,
  /** Cards draw the page alone; the article header adds the carbon copies beneath it. */
  variant = "card",
}: {
  seed: string;
  className?: string;
  variant?: "card" | "hero";
}) {
  const rule = 22;
  const top = 34;
  const marginX = 46;
  const stampRot = pick(seed, 1, -14, -4);
  const stampX = pick(seed, 2, 250, 300);
  const stampY = pick(seed, 3, 150, 180);
  const stampW = pick(seed, 4, 86, 110);

  // Ballpoint entries: a handful of ruled lines carry a stroke of "writing",
  // each a different length, so the page reads as written-in rather than blank.
  const entries: { y: number; x2: number; tail: number }[] = [];
  for (let line = 0; line < 9; line += 1) {
    if (pick(seed, 10 + line, 0, 9) < 3) continue;
    const y = top + line * rule - 5;
    const x2 = pick(seed, 30 + line, 150, 330);
    // A short second word at the line's far end, only where the entry leaves room.
    const tailX = pick(seed, 70 + line, 340, 372);
    const tail = pick(seed, 50 + line, 0, 3) === 0 && x2 < tailX - 50 ? tailX : 0;
    entries.push({ y, x2, tail });
  }

  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      // Decorative: the article title is right beside it in the DOM, so
      // describing this would make a screen reader announce the headline twice.
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="250" fill={SHEET} />

      {/* The carbon copies under the top sheet, only on the article header,
          where there is room for the stack to read. */}
      {variant === "hero" && (
        <g>
          <rect x="0" y="232" width="400" height="18" fill="var(--t-agent, #fbebb5)" />
          <rect x="0" y="238" width="400" height="12" fill="var(--t-agency, #dce7f7)" />
          <rect x="0" y="244" width="400" height="6" fill="var(--t-vendor, #d9f2e3)" />
        </g>
      )}

      <g stroke={INK} strokeWidth="1" opacity="0.22">
        {Array.from({ length: 10 }, (_, line) => (
          <line key={line} x1="0" x2="400" y1={top + line * rule} y2={top + line * rule} />
        ))}
      </g>

      <line x1={marginX} x2={marginX} y1="0" y2="250" stroke={MARGIN} strokeWidth="1.5" opacity="0.85" />

      <g stroke={PEN} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.62">
        {entries.map((entry) => (
          <g key={entry.y}>
            <path
              d={`M ${marginX + 12} ${entry.y} C ${marginX + 60} ${entry.y - 3}, ${entry.x2 - 60} ${entry.y + 2}, ${entry.x2} ${entry.y - 1}`}
            />
            {entry.tail > 0 && <path d={`M ${entry.tail - 24} ${entry.y} L ${entry.tail} ${entry.y - 1}`} />}
          </g>
        ))}
      </g>

      {/* The stamp outline, double-ruled like the page's rubber stamps. */}
      <g
        transform={`rotate(${stampRot} ${stampX + stampW / 2} ${stampY + 18})`}
        fill="none"
        stroke={INK}
        opacity="0.7"
      >
        <rect x={stampX} y={stampY} width={stampW} height="36" rx="3" strokeWidth="2.5" />
        <rect x={stampX + 4} y={stampY + 4} width={stampW - 8} height="28" rx="2" strokeWidth="1" />
        <path d={`M ${stampX + 14} ${stampY + 18} H ${stampX + stampW - 14}`} strokeWidth="5" strokeLinecap="round" opacity="0.55" />
      </g>
    </svg>
  );
}
