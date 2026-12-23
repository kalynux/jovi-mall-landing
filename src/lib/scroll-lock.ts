/**
 * One body scroll lock for every popup in the app — ModalShell, ResponsiveDialog,
 * the navbar drawer and the shop's BottomSheet all take it.
 *
 * Counted, not chained. Each popup used to save `body.style.overflow` on open and
 * put that value back on close, which only unwinds correctly when popups close in
 * the reverse order they opened AND never re-run their effect in between. The
 * shop's filter sheet broke both: it re-binds on every render (its `onClose` is an
 * inline arrow), and when it re-bound while the category sheet stacked on it was
 * open, the two effects swapped saved values. Closing both then left the page
 * with `overflow: hidden` for good — a shop that no longer scrolled.
 *
 * A count cannot get the order wrong: the first lock remembers what the page had,
 * the last release puts it back, and anything in between only moves the number.
 */
let holders = 0;
let saved = "";

/** Holds body scroll until the returned release is called. Release is idempotent. */
export function lockBodyScroll(): () => void {
  if (holders === 0) {
    saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  holders += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    holders -= 1;
    if (holders === 0) document.body.style.overflow = saved;
  };
}
