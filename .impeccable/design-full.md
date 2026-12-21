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

## Overview

**Creative North Star: "The Carbon Book"**

A njangi treasurer's register crossed with a carbon receipt book. One WhatsApp chat writes an order, and the order is copied through four carbon sheets: the white original for the customer, a mint copy for the vendor, a sky copy for the agency, a canary copy for the agent. Every surface is built from what that book is made of: emerald book-cloth for covers, crisp ruled paper for pages, ballpoint-blue handwriting for entries, rubber stamps for states, and one red margin rule that runs the full height of the page and from which every section hangs.

The world is a scope, not a global theme. It applies only inside an element carrying `.cb` (home, login and register, every marketing page, the blog and its articles); the site footer carries its own copy of the tokens as the book's colophon. The shop (`/shop`) takes the book's materials but not its theatre (see Shop, below). Density is editorial: billboard-scale condensed headlines against tiny printed ledger labels, generous section rhythm, long reading measured to 68ch. Covers are cheap to paint (a static weave of repeating gradients, no blur, no blend, no animation), because the audience is on entry-level Android phones and 2G/3G.

Proof stays honest. Every demonstration (the receipt, the ledger, the sample chat) is labelled as an example in print, and the 10K / 500 / 2M / 15 figures are written as first-year goals, never as achieved counts. No testimonials, logos or invented numbers dress the book.

**Key Characteristics:**
- Emerald cloth for covers (hero, chapter breaks, back cover); ruled paper for reading.
- One tint and one ink per party, set by a single class; every accent in that section derives from it.
- A single 2px red margin rule per page; content starts one indent past it, nothing crosses it.
- Condensed Archivo caps for printed headings, Kalam for ballpoint entries, JetBrains Mono for numbers, Plus Jakarta for everything read.
- Square 3px corners, soft offset paper shadows, perforated and torn edges.
- Motion is two verbs: ink writes in from the start edge, states land as a stamp.

## Colors

A committed emerald cover, warm white paper, and four carbon tints, each paired with the ink mixed for it.

### Primary
- **Book-Cloth Emerald** (cloth): the cover. Hero, cloth chapters, the back cover, the auth screen's full-bleed field, the filled ink button on paper, and the perforation dots punched along a receipt's top edge. `cloth-deep` is the darker cloth for a closing cover and the stamp ground on it.

### Secondary
- **Canary Highlight** (canary): the one warm word on the cloth (the highlighted word in a cover headline), focus rings on cloth, and the pen colour when handwriting sits directly on the cover.
- **Ballpoint Blue** (ballpoint): every handwritten entry on paper, article links, reading progress, focus rings on paper.

### Tertiary
- **Rubber-Stamp Red** (stamp): stamped states (CONFIRMED, receipt numbers) and the active thumb-index tab.
- **Margin Red** (margin): the page-long margin rule only, and at 55% the fainter echo inside a receipt or auth sheet.

### Party tints and inks
- **White Original** (paper) with **Customer Green** (ink-customer).
- **Mint Copy** (tint-vendor) with **Book-Cloth Emerald** (cloth) as the vendor ink.
- **Sky Copy** (tint-agency) with **Agency Blue** (ink-agency).
- **Canary Copy** (tint-agent) with **Agent Umber** (ink-agent).
- The platform's own ink is the cloth. A role marketing page lightens its tint into the page ground (58% tint into white for vendor and agency, 52% for agent) and rules it in its own ink.

### Neutral
- **Carbon Black** (ink): headings, heavy rules (2px under heads and above totals).
- **Graphite** (ink-2): body copy and ledes on paper.
- **Pencil Grey** (ink-3): column heads, example captions, fine print.
- **Paper Edge** (paper-edge): borders and step separators on a sheet.
- **Feint Rule** (rule): the faint blue ruling of the paper, one line every 32px.
- **Colophon Paper** (colophon-paper): the footer's warmer stub.
- **WhatsApp Green** (whatsapp): only on the WhatsApp action, never as a brand accent.

### Dark theme
The ruled pages go dark (dark-paper ground, dark-ink text, dark-ballpoint pen, dark-stamp, and the light inks dark-ink-mint, dark-ink-agency, dark-ink-agent). The cloth stays emerald (dark-cloth), and anything laid on it stays paper.

### Named Rules
**The One Token Per Party Rule.** A party's copy is chosen by one class (`cb-sheet--customer|vendor|agency|agent`, `data-role` on a role card, `mk--<party>` on a page, the blog's `role-*` category class). It sets the sheet ground and the role ink, and every accent inside (button fill, tab, ruled lines, stamp, link underline, highlighted word) reads from those two variables. Never colour a party element by hand.

**The Dimmed Paper Rule.** In the dark theme the cover stays emerald, so a sheet laid on cloth stays paper: dimmed-paper ground with the light-theme tints and inks. Only the ruled page grounds between cloth sections go dark.

**The Canary On Cloth Rule.** Ballpoint blue vanishes into green. On the cloth, pen and focus turn canary; a sheet on the cloth takes the paper inks back.

## Typography

**Display Font:** Archivo, variable on weight and width (fallback Plus Jakarta Sans)
**Body Font:** Plus Jakarta Sans (fallback ui-sans-serif, system-ui)
**Pen Font:** Kalam 400, not preloaded (fallback Segoe Print, Bradley Hand, cursive)
**Number Font:** JetBrains Mono, tabular figures

**Character:** The receipt book's printed voice, condensed heavy caps at billboard scale, set against a plain humanist body and a ballpoint hand. The width axis carries the roles: 68 for headlines, 80 for stamps, 88 for printed labels.

### Hierarchy
- **Display** (820, width 68, hero clamp(3.4rem, 15.5vw, 5.5rem) rising to clamp(5rem, 7.4vw, 7.75rem) from 1024px, line-height 0.86): the cover headline only, white on cloth with one canary word.
- **Headline** (820, width 68, clamp(2.75rem, 7.4vw, 6rem), 0.9): section and chapter heads; marketing covers run clamp(2.75rem, 11.2vw, 5.75rem).
- **Title** (820, width 68, clamp(2rem, 4.2vw, 3.25rem), 0.9): sub-heads, copy titles, modal and auth titles.
- **Lede** (400, clamp(1.0625rem, 1.4vw, 1.1875rem), 1.6, max 40rem): the sentence under a head.
- **Body** (400, 1.0625rem rising to 1.125rem at 768px, 1.75, 68ch): article text and long reading.
- **Label** (Archivo 700, width 88, 0.6875rem, 0.14em, uppercase): tabs, ledger column heads, phase heads, running heads, totals, "example" captions. Labels name the thing they sit on; they are never a kicker above a headline.
- **Stamp** (Archivo 800, width 80, 0.75rem, 0.1em, uppercase): states only.
- **Pen** (Kalam 400, 1.12em): entries a person would write: line items, times, what a party keeps, signatures.
- **Number** (JetBrains Mono, tabular): amounts, receipt numbers, times in columns.

### Named Rules
**The Arabic Rule.** None of the Latin faces carry Arabic, and condensed caps, tracking and uppercase mean nothing in a joined script. Under `:lang(ar)` display, label, pen, stamp, badge and running-head type switch to a system Arabic stack ("Segoe UI", Tahoma, "Arabic Typesetting", system-ui), drop the width axis, tracking and uppercase, and loosen display leading to 1.3 (1.15 on the hero). Because globals set `:lang(ar) { line-height: 1.8 }` on every element, spans and ems inside a heading must set `line-height: inherit`.

**The Pen Is Never Alone Rule.** Every pen entry is real text and never the only carrier of meaning, which is why Kalam is allowed to load late.

## Layout

The page is a notebook spread. A margin position (`margin-x` = the gutter, or the centred 82rem wrap's edge plus the gutter) places one 2px red rule from the top of the cover to the bottom of the back cover, painted above section grounds. Every wrap pads its start edge to the margin plus one indent (clamp(0.875rem, 2.6vw, 2.75rem)), so content always hangs from the rule and never crosses it. The footer continues the rule into the colophon on any page that is a carbon book. Auth screens drop the page rule; their sheet carries its own.

Sections breathe at clamp(4.5rem, 10vw, 8.5rem) block padding. A page that opens on cloth marks its first section `cb-top-cloth`, which pads clamp(6.5rem, 14vw, 9rem) on top and lets the cloth run up under the transparent header.

Mobile first, verified at 320, 390, 768, 1024 and 1440. Single column by default; ledger columns appear at 768px; cover grids split at 1024px; the ledger's heading goes sticky beside it from 1200px. At 640 to 1023px the party copies lie scattered across the width (88% wide, alternate copies pushed to the end) instead of one column. Below 360px the hero's chat pill tightens so it never outruns the screen. The thumb index rail hides below 768px because any tappable hit area there would cover full-width buttons.

## Elevation & Depth

Depth is paper on a desk: soft, offset, warm-black shadows under sheets and pressable buttons, a tight 1px contact line plus a long diffuse fall. Nothing glows, nothing blurs, and no surface uses backdrop-filter. Sheets carry slight resting rotations (copies at a degree or two, the hero book at -1.25deg on phones and 2deg on desktop, mirrored in RTL) so the stack reads as handled paper.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 1px 1px rgba(26,25,21,0.06), 0 22px 44px -22px rgba(26,25,21,0.5)`): every sheet, receipt copy and modal.
- **Paper button** (`box-shadow: 0 1px 0 rgba(0,0,0,0.14), 0 14px 26px -14px rgba(0,0,0,0.65)`): the white button on cloth; deepens on hover with a 2px lift.
- **Ink button** (`box-shadow: 0 1px 0 rgba(0,0,0,0.18), 0 12px 22px -12px rgba(4,49,31,0.7)`): the cloth-filled button on paper.
- **Modal** (sheet plus `0 40px 80px -30px rgba(0,0,0,0.55)`).

### Named Rules
**The Paper Not Plastic Rule.** Shadows are always soft and offset downward; there are no hard offset block shadows and no coloured glows in this world.

## Shapes

Square-cut stationery. Sheets, buttons, stamps, tabs and role cards take 3px corners; swatches, badges, slips and code take 2px; the modal 4px. Only the chrome that is not paper is softer: the header logo plate and the auth bar's links at 6px, and chat bubbles at 9px with one tucked 2px corner toward the speaker. Edges carry the world's signatures: perforation dots punched in the cover colour along a receipt's top, a dashed tear line with scissors at the colophon, perforated feet on auth sheets, and tabs cut from a sheet's own tint standing above its top edge.

## Components

### Buttons
Tactile sheets you can press.
- **Shape:** 3px corners, 3.5rem minimum height (3.75rem in the hero to match the chat pill), Jakarta 700 at 1.0625rem.
- **Paper (on cloth):** white with deep green text; lifts 2px on hover.
- **Ink (on paper):** cloth-filled with white text; on a party's sheet it fills with that party's ink and darkens 14% toward black on hover (toward white in the dark theme, with near-black text).
- **WhatsApp:** WhatsApp green with dark green text, icon tucked to the start.
- **Link (the quiet second action):** a 2px pen underline at 55% of the role ink, tightening from 6px to 4px offset on hover; canary underline on cloth.
- **States:** active presses to 0.98; focus is a 3px canary ring on cloth, ballpoint on paper; arrows nudge 3px toward the inline end and mirror in RTL.

### Sheets and party copies
- **Corner Style:** 3px.
- **Background:** the party tint; text in carbon black.
- **Shadow Strategy:** the sheet shadow.
- **Furniture:** a printed tab above the top edge in the sheet's tint, ruled lines at 22% of the role ink, a "keeps" line with a printed label and a pen entry, and one ink button.
- **Internal Padding:** clamp(1.5rem, 3vw, 2.25rem). Hover (pointer devices only) straightens the rotation and lifts 4px.

### Stamps
A double-ruled rubber stamp, rotated (-4deg default), in the stamp red or the ink of the party it marks, at 94% opacity. Lands with the stamp motion. Used for order states and the stamped promises; never for decoration.

### Role cards and the Get Started modal
The role picker (auth and the Get Started modal) shows four party copies: tinted card, 1px border at 28% of the party ink, outlined icon box, outlined uppercase badge. Pressed adds a 1.5px inset ring in the ink. The modal portals to body, so its panel carries the world itself as a paper sheet with 4px corners and no page rule.

### Navigation
On a page that opens on cloth, the shared header stays transparent and turns light (white text, white logo plate, white Get Started) until it scrolls into its usual surface; the language popover stays a light surface throughout. Auth screens replace the header with a bar on the cloth: wordmark, Home and Market links as 6px outlined chips, language and theme controls. A fixed thumb index on the inline-end edge marks sections with grey tabs; the current one widens and turns stamp red, and hovering prints its label.

### Receipt book (signature)
The hero object: a rotated stack whose white top sheet fills from a live chat into pen order lines, totals in mono, and lands a CONFIRMED stamp in a reserved zone. The vendor, agency and agent copies show as narrower tinted strips beneath with edge tabs that tick as each copy is written.

### Ledger (signature)
The six stages of one order as ruled rows: a pen time, a bold entry with a line of explanation, the party with its swatch, and a stamped status. Rows write in as they scroll into view.

### Colophon
The footer: warm paper stub with its own token copy, a dashed tear line with scissors at the top, aligned to and continuing the margin rule on carbon pages.

### Shop
The shop is the Operate surface, so it gets the materials and none of the voice: no margin rule, no ballpoint, no rise-on-scroll. `src/components/shop/carbon-shop.css` re-points the shop's own tokens on `html:has(.shop-shell)`, so the sheets and dialogs that portal to `<body>` inherit them. Light and dark colour values sit on `:not(.dark)` and `.dark` variants, because the bare selector ties `html.dark` on specificity. What it sets:

- **App bar on cloth (`.cbs-bar`).** The wordmark sits on a white plate with the "Mall" half in canary; the page title is set in Archivo at width 80; the live desktop tab is a canary square. The native status bar is set to light content whenever `.cbs-bar` or `.cb-auth` is on screen (`NativeShell`).
- **Paper on a warm desk.** The background is `#f3f1eb` with white paper surfaces. Radii are 2 to 4px; bottom sheets are 12px at the top. Shadows are the book's soft sheet shadows.
- **Stamps.** Every `Badge` is printed caps in its own ink (`--stamp-ink`). A solid badge over a photo is a paper patch with an inked border (night paper in dark); in dark mode every stamp lifts its ink toward white.
- **Printed figures for money.** `PriceDisplay` and headline totals (`.cbs-figure`) use Archivo at width 84 with tabular digits. The ledger mono was tried and rejected: it ran too wide for a two-up phone card, and its dotted zeros read as code.
- **Tab bar.** The page is marked by a 3px cloth tab on the bar's top edge, not a pill.
- **Arabic** falls back to the sans for the bar title, tabs, display, stamps and prices.

### Motion
- **Write** (clip-path wipe from the start edge, 0.7 to 0.75s, the shared ease-out, 110ms stagger; mirrored keyframes in RTL).
- **Stamp** (scale 1.65 to 0.95 to 1 over 0.48s, `cubic-bezier(0.2, 0.8, 0.2, 1)`, 520ms after its row).
- **Rise** (14px translate and fade, 0.7s, 90ms stagger; uses `translate` so rotated sheets keep their resting angle).
- Content is visible by default. Script arms only blocks below the fold and only when motion is allowed. Under reduced motion every animation and button transition is off.

## Do's and Don'ts

### Do:
- **Do** scope every rule under `.cb` and write selectors two classes deep (`.cb .cb-x`), so they outrank single Tailwind utilities on shared components without !important and never leak onto a page that has not joined the book.
- **Do** pick a party with one class and let `--sheet-bg` and `--role-ink` drive every accent in that block.
- **Do** keep sheets on the cloth as dimmed paper in the dark theme.
- **Do** hang every section from the margin rule: content starts one indent past it.
- **Do** label every demonstration as an example in print, and write 10K / 500 / 2M / 15 as first-year goals.
- **Do** give Arabic headings a system Arabic face with no tracking or uppercase, and set `line-height: inherit` on spans inside them.
- **Do** check 320, 390, 768, 1024 and 1440 before calling a layout done; phones first.
- **Do** keep covers static and cheap: repeating gradients only, nothing animated, nothing blurred.

### Don't:
- **Don't** hand-write `-webkit-backdrop-filter`; Lightning CSS then strips the standard property and the blur dies in Chrome and Firefox. The world uses no backdrop-filter at all.
- **Don't** put tracking on a `.tag` from a utility class.
- **Don't** draw a second red rule on a page, or let content cross the margin.
- **Don't** put a printed label above a headline as a kicker; labels name the thing they sit on.
- **Don't** use ballpoint blue on the cloth, or the WhatsApp green as a brand accent.
- **Don't** invent counts, testimonials or logos as proof.
- **Don't** bring the book's voice into `/shop` (margin rule, ballpoint, scroll reveals); it takes the materials only.
- **Don't** use hard offset shadows, glows or rounded-pill sheets; paper is square-cut and casts soft shadows.
