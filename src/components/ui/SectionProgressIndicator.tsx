"use client";
import { useSectionNav } from "@/components/scroll/SectionNavProvider";

/**
 * The landing page's section rail, drawn as a register's thumb index: one tab
 * per section on the inline-end edge, the current one pulled out in the
 * margin's red, its name printed beside it on hover or focus. Styles are
 * `.cb-index*` in components/home/carbon-book.css.
 *
 * State comes from SectionNavProvider; there is no scroll listener here.
 */
export default function SectionProgressIndicator() {
  const { sections, activeId, scrollToId } = useSectionNav();

  return (
    <nav className="cb-index" aria-label="Page sections">
      {sections.map(({ id, label }) => {
        const isActive = id === activeId;
        return (
          <button
            key={id}
            type="button"
            onClick={() => scrollToId(id)}
            aria-label={`Go to ${label}`}
            aria-current={isActive ? "true" : undefined}
            className="cb-index__btn"
          >
            <span className="cb-index__label" aria-hidden="true">
              {label}
            </span>
            <span className="cb-index__tab" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
}
