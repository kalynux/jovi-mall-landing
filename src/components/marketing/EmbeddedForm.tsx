/**
 * A third-party hosted form, embedded in the page.
 *
 * Server component with no hydration, like the rest of the marketing kit.
 *
 * Three things this wrapper exists to handle, none of which the raw embed
 * snippet does:
 *
 * - **Size.** Google's snippet ships `width="640" height="957"`, which overflows
 *   a 360px phone. The frame is fluid instead, and taller on small screens
 *   because the fields stack. An embedded form scrolls internally, so a frame
 *   that is slightly too short costs a scroll rather than losing a question.
 * - **Theme.** The form is always light, whatever the site theme. Dropped
 *   straight onto a dark page it reads as a lit slab someone forgot to style, so
 *   it sits on a white slip with a perforated edge (the Carbon Book's paper,
 *   carbon-marketing.css) that looks intentional in both themes.
 * - **Disclosure.** It is a third-party frame that sets its own cookies, and
 *   this site has no consent banner. `note` says so in one plain line.
 */
export default function EmbeddedForm({
  src,
  title,
  note,
  fallbackLabel,
}: {
  src: string;
  /**
   * Accessible name for the frame. Required — an `<iframe>` without one is
   * announced as an unlabelled document, which is a real barrier rather than a
   * lint nit.
   */
  title: string;
  note?: string;
  /** Text for the escape hatch below the frame. */
  fallbackLabel: string;
}) {
  return (
    <div className="mk-form">
      {/* A white slip torn from the book, whatever the site theme: the form is
          always light, and on paper it reads as the thing it is. */}
      <div className="cb-sheet mk-slip mk-slip--perf mk-form__slip">
        {/* Deliberately childless. An `<iframe>` has no fallback content model
            in HTML5: a browser parses anything between the tags as text rather
            than as elements, so markup put there survives in React's tree but
            not in the DOM — which is a hydration mismatch on every load. The
            escape hatch is a sibling below instead, where it also happens to be
            visible to the people who need it. */}
        <iframe src={src} title={title} loading="lazy" className="mk-form__frame" />
      </div>
      <p className="mk-form__alt">
        <a href={src} target="_blank" rel="noopener noreferrer" className="cb-link">
          {fallbackLabel}
        </a>
      </p>
      {note && <p className="mk-form__note">{note}</p>}
    </div>
  );
}
