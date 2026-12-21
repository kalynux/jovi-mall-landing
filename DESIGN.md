---
name: Wi-Mall
description: Commerce runs on conversation. One WhatsApp chat writes an order through four carbon copies, and every party keeps its own.
colors:
  cloth: "#066844"
  cloth-deep: "#043d28"
  canary: "#fbe7a1"
  paper: "#ffffff"
  paper-edge: "#e6e4de"
  tint-vendor: "#d9f2e3"
  tint-agency: "#dce7f7"
  tint-agent: "#fbebb5"
  ink-customer: "#0b6b45"
  ink-agency: "#1e4fb8"
  ink-agent: "#8a4a06"
  ink: "#1a1915"
  ink-2: "#45423a"
  ink-3: "#66625a"
  ballpoint: "#24358f"
  stamp: "#c23a2b"
  margin: "#d8503e"
  rule: "#d9e3f1"
  whatsapp: "#25d366"
  colophon-paper: "#f6f4ee"
  dark-cloth: "#05573a"
  dark-paper: "#1b1a15"
  dimmed-paper: "#ecebe5"
  dark-ink: "#f3f1ea"
  dark-ink-mint: "#6fdcaf"
  dark-ink-agency: "#93b9ff"
  dark-ink-agent: "#f2c260"
  dark-ballpoint: "#aebcff"
  dark-stamp: "#f2826f"
typography:
  display:
    fontFamily: "Archivo, Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.4rem, 15.5vw, 5.5rem)"
    fontWeight: 820
    lineHeight: 0.86
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 68"
  headline:
    fontFamily: "Archivo, Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 7.4vw, 6rem)"
    fontWeight: 820
    lineHeight: 0.9
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 68"
  title:
    fontFamily: "Archivo, Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.2vw, 3.25rem)"
    fontWeight: 820
    lineHeight: 0.9
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 68"
  lede:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.4vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Archivo, Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.14em"
    fontVariation: "'wdth' 88"
  stamp:
    fontFamily: "Archivo, Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.1em"
    fontVariation: "'wdth' 80"
  pen:
    fontFamily: "Kalam, Segoe Print, Bradley Hand, cursive"
    fontSize: "1.12em"
    fontWeight: 400
    lineHeight: 1.15
  number:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontWeight: 400
    letterSpacing: "0"
    fontFeature: "'tnum'"
rounded:
  slip: "2px"
  sheet: "3px"
  modal: "4px"
  chrome: "6px"
  bubble: "9px"
spacing:
  gutter: "clamp(0.75rem, 4vw, 3rem)"
  indent: "clamp(0.875rem, 2.6vw, 2.75rem)"
  section: "clamp(4.5rem, 10vw, 8.5rem)"
  wrap: "82rem"
  measure: "68ch"
components:
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.cloth}"
    rounded: "{rounded.sheet}"
    padding: "0 1.6rem"
    height: "3.5rem"
  button-ink:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sheet}"
    padding: "0 1.6rem"
    height: "3.5rem"
  button-ink-hover:
    backgroundColor: "#075a3c"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "#062b17"
    rounded: "{rounded.sheet}"
    height: "3.5rem"
  sheet-customer:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "clamp(1.5rem, 3vw, 2.25rem)"
  sheet-vendor:
    backgroundColor: "{colors.tint-vendor}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  sheet-agency:
    backgroundColor: "{colors.tint-agency}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  sheet-agent:
    backgroundColor: "{colors.tint-agent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  stamp:
    textColor: "{colors.stamp}"
    typography: "{typography.stamp}"
    rounded: "{rounded.sheet}"
    padding: "0.32em 0.6em 0.28em"
  modal:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.modal}"
  colophon:
    backgroundColor: "{colors.colophon-paper}"
    textColor: "{colors.ink}"
---

# Design System: Wi-Mall

<!-- impeccable:design-map -->
Name: Wi-Mall
Colors: primary: cloth #066844; secondary: canary #fbe7a1; tertiary: stamp #c23a2b; neutral: paper #ffffff; primary: cloth-deep #043d28; primary: dark-cloth #05573a; secondary: ballpoint #24358f (+22 more in the sidecar)
Fonts: Archivo (display, headline, title, label, stamp); Plus Jakarta Sans (lede, body); Kalam (pen); JetBrains Mono (number)
Type sizes: display clamp(3.4rem, 15.5vw, 5.5rem), headline clamp(2.75rem, 7.4vw, 6rem), title clamp(2rem, 4.2vw, 3.25rem), lede clamp(1.0625rem, 1.4vw, 1.1875rem), body 1.0625rem, label 0.6875rem (+2 more in the frontmatter)
Spacing: gutter clamp(0.75rem, 4vw, 3rem), indent clamp(0.875rem, 2.6vw, 2.75rem), section clamp(4.5rem, 10vw, 8.5rem), wrap 82rem, measure 68ch
Radius: slip 2px, sheet 3px, modal 4px, chrome 6px, bubble 9px
North Star: "The Carbon Book"
Rules:
- The One Token Per Party Rule. A party's copy is chosen by one class (`cb-sheet--customer|vendor|agency|agent`, `data-role` on a role card, `mk--<party>` on a page, the blog's `role-*` category class).
- The Dimmed Paper Rule. In the dark theme the cover stays emerald, so a sheet laid on cloth stays paper: dimmed-paper ground with the light-theme tints and inks.
- The Canary On Cloth Rule. Ballpoint blue vanishes into green.
- The Arabic Rule. None of the Latin faces carry Arabic, and condensed caps, tracking and uppercase mean nothing in a joined script.
- (+2 more)
Elevation:
- Sheet: 0 1px 1px rgba(26,25,21,0.06), 0 22px 44px -22px rgba(26,25,21,0.5)
- Paper button: 0 1px 0 rgba(0,0,0,0.14), 0 14px 26px -14px rgba(0,0,0,0.65)
- Ink button: 0 1px 0 rgba(0,0,0,0.18), 0 12px 22px -12px rgba(4,49,31,0.7)
- (+1 more)
Don't:
- Don't hand-write `-webkit-backdrop-filter`; Lightning CSS then strips the standard property and the blur dies in Chrome and Firefox.
- Don't put tracking on a `.tag` from a utility class.
- Don't draw a second red rule on a page, or let content cross the margin.
- Don't put a printed label above a headline as a kicker; labels name the thing they sit on.
- Don't use ballpoint blue on the cloth, or the WhatsApp green as a brand accent.
- Don't invent counts, testimonials or logos as proof.
- Don't bring the book's voice into `/shop` (margin rule, ballpoint, scroll reveals); it takes the materials only.
- Don't use hard offset shadows, glows or rounded-pill sheets; paper is square-cut and casts soft shadows.
Components (16): Buttons, Stamps, Navigation, Receipt book (signature), Ledger (signature), Colophon, Shop, Motion, Paper Button, Ink Button, Pen Link, Party Copy, Rubber Stamp, Role Card, Cover Headline, Ledger Row
Map: src/components/shop/carbon-shop.css
Full: .impeccable/design-full.md (read a section when you need its detail)
