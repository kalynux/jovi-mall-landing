import type { ReactNode } from "react";

/**
 * Hyphenated words ("Wi-Mall", "e-commerce") are kept on one line: display
 * and pen type break at the hyphen otherwise, and "Wi-" / "Mall" on two lines
 * reads as two words. The `mk-nowrap` class lives in carbon-marketing.css.
 */
export function keepWhole(text: string): ReactNode {
  const parts = text.split(/(\S+-\S+)/u);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="mk-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  );
}
