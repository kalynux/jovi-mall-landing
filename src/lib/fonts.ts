import { Archivo, JetBrains_Mono, Kalam, Plus_Jakarta_Sans } from "next/font/google";

/**
 * Fonts are self-hosted at build time rather than fetched from fonts.gstatic.com
 * at runtime. The old `<link>` in the layout blocked first paint on a round trip
 * to Google's servers; these are served from our own origin, preloaded, and
 * given a matched fallback so text does not reflow when the real face lands.
 *
 * Both are variable fonts, so no `weight` is declared — the whole axis ships in
 * one file, which covers the 400–800 range the design uses.
 *
 * Latin subset only, on purpose: neither family has Arabic glyphs, and :lang(ar)
 * in globals.css hands RTL text to a system stack instead.
 */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-jakarta",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

/**
 * The home page's printed voice: the condensed caps of a receipt book's headings
 * and the headline set at billboard scale. Variable on weight AND width, so the
 * condensed headline and the wider stamp captions come from one file. Used by
 * components/home/carbon-book.css, and self-hosted here like the other two.
 */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/**
 * Ballpoint entries on the home page's receipts. Decorative and never the only
 * carrier of meaning (every pen entry is real text), so it is not preloaded: the
 * first paint never waits on it, and the fallback is a cursive. Kalam rather than
 * a CJK pen face: Google slices those into ~100 unicode-range files, which
 * Turbopack cannot resolve and no visitor should download.
 */
export const pen = Kalam({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-pen",
});
