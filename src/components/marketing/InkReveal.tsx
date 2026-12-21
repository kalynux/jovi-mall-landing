"use client";
import { createElement, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useInkReveal } from "@/components/home/useInkReveal";

/**
 * The home page's write-in, as a wrapper a server component can place.
 *
 * Children marked `.cb-w` are wiped on in ink and `.cb-rise` children rise in
 * when the block first scrolls into view; see `useInkReveal` for when a block
 * is armed at all (never for reduced motion, never above the fold, never
 * without script). Everything inside stays server-rendered.
 */
export default function InkReveal({
  as = "div",
  className,
  style,
  children,
}: {
  as?: "div" | "ol" | "ul" | "dl";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { ref, ...data } = useInkReveal<HTMLElement>();
  return createElement(as, { ref: ref as RefObject<HTMLElement>, className, style, ...data }, children);
}
