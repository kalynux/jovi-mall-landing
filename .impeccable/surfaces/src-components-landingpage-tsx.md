---
version: 1
slug: "src-components-landingpage-tsx"
primary_target: "src/components/LandingPage.tsx"
related_targets: []
---

# Surface brief: home page (src/components/LandingPage.tsx)

- Scope: the `/` landing page in all five locales (en, fr, pt, es, ar/RTL), light and dark themes. Navbar gets an on-cloth tone for this page only; Footer, modals and other routes unchanged.
- Mode: Persuade.
- Audience: customers first, then vendors, agencies, agents (PRODUCT.md priority).
- Job: in seconds, a visitor understands that a WhatsApp chat becomes a delivered order, that Wi-Mall connects independent vendors, delivery agencies and agents (it is neither a seller nor a courier), and takes "Get Started" or opens the bot.
- Proof: demonstrations only, labelled as examples. No invented counts, testimonials or logos; the 10K/500/2M/15 figures stay framed as first-year goals.
- Constraints: keep Get Started → RoleSelectorModal, the WhatsApp/Telegram ChatPill as the second hero action, RoleCtaButton flows, locale-aware Link, planFacts fine print, reduced-motion, low-data phones, RTL. The Platform Engine diagram may be redesigned (user, 2026-12-20). Display face may be added; Jakarta stays for body.

## Direction contract

THESIS: One WhatsApp chat writes an order through four carbon copies, and every party keeps its own. The page refuses the category's split hero with a floating phone, gradient glow and feature-card grid.

OWN-WORLD: Emerald book-cloth (brand green-700, woven texture) as the committed field for hero and close; crisp ruled paper sheets for content: white original (customer), mint vendor copy, sky agency copy, canary agent copy. Ballpoint-blue entries, a single red margin rule, rubber stamps for states, condensed Archivo caps for printed headings, JetBrains Mono for receipt numbers and amounts. Square 3px corners, soft offset paper shadows, perforated edges.

STORY: The visitor watches a chat fill in a receipt (hero), reads how that one order is logged line by line through six stages (the ledger), sees the copy each party keeps and what they do with it (four sheets, each with its own call to action), learns it works on the phones and networks they have, reads the stamped promises and stated goals, and closes on the back cover with Get Started.

FIRST VIEWPORT: Emerald cloth, full bleed. Headline "Commerce runs on conversation." in condensed Archivo at billboard scale (white, "conversation." in canary) on the start side, subtitle, then Get Started (paper button) beside the WhatsApp/Telegram pill. On the end side, a receipt book slightly rotated: the white top sheet fills from the live chat into ballpoint order lines and lands a CONFIRMED stamp; vendor, agency and agent copies show beneath as offset tinted sheets with edge tabs. Phones stack headline, actions, then the book.

FORM: Grounded candidate 7 of 7, "The Carbon Book" (njangi treasurer's register + carbon receipt book). seed:245b36551016e814.
Raises: brine calendar (every entry carries its stage stamp and time); curved crease (one red margin rule runs the page and every section hangs from it); shader portal (headline at billboard scale against tiny ledger labels); parametric identity (each role's carbon tint drives every accent in its section, one token per role).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions
- Signature interaction: the hero receipt writes itself from the chat and the stamp lands; the ledger rows write in as they scroll into view.
