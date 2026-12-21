"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Writes a block in, the way the page writes everything: ink wiped on from the
 * start edge, stamps landing after it (`.cb-w` / `.cb-rise` children, see
 * carbon-book.css).
 *
 * Content is visible by default. The block is only *armed* (hidden, waiting to
 * be written) when script runs, motion is allowed, and the block is still
 * below the fold at mount, so a reload halfway down the page, a reduced-motion
 * visitor, and a visitor without JavaScript all see finished ink at once.
 *
 * Spread the returned props on the block's root.
 */
export function useInkReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    // Arming from an effect is the point: the server and the hydrating render
    // both leave the block unarmed (visible), and only a live, motion-allowed
    // client with the block still below the fold hides it to write it in.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPlay(true);
          io.disconnect();
        }
      },
      // Starts a little before the block is fully in, so the writing is under
      // way as it is read rather than after.
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, "data-armed": armed ? "true" : undefined, "data-play": play ? "true" : undefined };
}
