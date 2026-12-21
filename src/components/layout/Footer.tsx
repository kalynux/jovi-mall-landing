"use client";
import { Link } from "@/i18n/navigation";
import { Facebook, Instagram, Scissors } from "lucide-react";
import WiMallMark from "@/components/brand/WiMallMark.generated";
import { BRAND, SOCIAL_LINKS } from "@/lib/constants";
import { useLocale, useTranslations } from "next-intl";
import { legalUrl } from "@/lib/legal";
import { useOptionalSectionNav } from "@/components/scroll/SectionNavProvider";
import { keepWhole } from "@/components/marketing/keepWhole";
import "@/components/marketing/carbon-marketing.css";

/** Keyed by `SOCIAL_LINKS[].network`, so adding a profile without a glyph is a type error. */
const SOCIAL_ICONS = { Instagram, Facebook } satisfies Record<(typeof SOCIAL_LINKS)[number]["network"], unknown>;

export default function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("navbar");
  const locale = useLocale();
  // Optional: null when the Footer is rendered off the landing page (e.g. /shop).
  const sectionNav = useOptionalSectionNav();

  // Route in-page section anchors through the full-page scroller when present;
  // otherwise let the Link navigate (anchors resolve to the landing page).
  const handleLink = (e: React.MouseEvent, href: string) => {
    const id = href.startsWith("#") ? href.slice(1) : "";
    if (id && sectionNav && sectionNav.sections.some((s) => s.id === id)) {
      e.preventDefault();
      sectionNav.scrollToId(id);
    }
  };

  const resolveHref = (href: string) =>
    href === "#" || !href.startsWith("#") || sectionNav ? href : `/${href}`;

  // The role entries point at the standalone pages rather than at landing
  // anchors. The header keeps the anchors because they drive the landing's
  // full-page scroller; the footer is on every page, so it is where the real
  // URLs belong — and sitewide links are what let those pages rank at all.
  const footerLinks = [
    {
      label: t("platform"),
      links: [
        { label: nav("shop"), href: "/shop" },
        { label: nav("vendors"), href: "/vendors" },
        { label: nav("agencies"), href: "/agencies" },
        { label: nav("agents"), href: "/agents" },
        { label: nav("customers"), href: "/customers" },
        { label: nav("apps"), href: "/apps" },
      ],
    },
    {
      label: t("learn"),
      links: [
        { label: nav("blog"), href: "/blog" },
        { label: nav("pricing"), href: "/pricing" },
        { label: nav("faq"), href: "/faq" },
        { label: nav("cameroon"), href: "/cameroon" },
      ],
    },
    {
      // The blog moved up into "Learn" and became a real href. It sat here as a
      // dead "#" beside About/Careers/Contact, which is the wrong company: it is
      // something to read, and a sitewide link is what lets its articles rank.
      //
      // These three were dead "#" stubs until the pages behind them existed.
      // They are also in the header's "Company" dropdown now, but the footer
      // link stays: it is what puts them in front of a crawler on every page.
      label: t("company"),
      links: [
        { label: t("about"), href: "/about" },
        { label: t("careers"), href: "/careers" },
        { label: t("contact"), href: "/contact" },
      ],
    },
    {
      label: t("legal"),
      links: [
        // The Legal Centre on the CDN, in English and French; see lib/legal.ts.
        // The hub leads: it links the documents not listed here (the seller
        // and delivery-partner agreements, prohibited items).
        { label: t("legalCentre"), href: legalUrl("legal-centre", locale) },
        { label: t("terms"), href: legalUrl("terms-of-service", locale) },
        { label: t("privacy"), href: legalUrl("privacy-policy", locale) },
        { label: t("returnsRefunds"), href: legalUrl("returns-refunds-policy", locale) },
        { label: t("cookies"), href: legalUrl("cookie-policy", locale) },
      ],
    },
  ];

  // The book's colophon (styles: .cb-foot in components/marketing/carbon-marketing.css):
  // the stub you keep, torn along a perforation, with the imprint at its foot.
  return (
    <footer className="cb-foot">
      <div className="cb-foot__tear" aria-hidden="true">
        <Scissors className="cb-foot__scissors" />
      </div>
      <div className="cb-foot__wrap">
        {/* Brand block first, then one column per link group. */}
        <div className="cb-foot__grid">
          <div className="cb-foot__brand">
            <Link href="/" className="cb-foot__home" aria-label={t("logoAriaLabel")}>
              <WiMallMark className="cb-foot__mark" />
              <span className="cb-foot__name">{BRAND.name}</span>
            </Link>
            {/*
              The catalogue, not BRAND.description — this paragraph is read by a
              visitor, and it was the last English on an otherwise French page.
              BRAND.description stays where it is: it also feeds the PWA manifest
              and the JSON-LD, neither of which is per-locale here.
            */}
            <p className="cb-foot__desc">{t("description")}</p>
            {/* These were three `href="#"` stubs (Twitter, LinkedIn, Instagram)
                sharing one "Social link" label. Only profiles that exist are
                listed now, each named for a screen reader. */}
            <div className="cb-foot__socials">
              {SOCIAL_LINKS.map(({ network, url }) => {
                const Icon = SOCIAL_ICONS[network];
                return (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("socialAriaLabel", { network })}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Link groups. Every one stays a real anchor in the HTML: the header's
              dropdown children are not, so these are what let the role pages
              and the legal documents be crawled from every page. */}
          {footerLinks.map((group) => (
            <div key={group.label}>
              <h3 className="cb-foot__head">{group.label}</h3>
              <ul className="cb-foot__links">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    {link.href.startsWith("https://") ? (
                      <a href={link.href} target="_blank" rel="noopener">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={resolveHref(link.href)} onClick={(e) => handleLink(e, link.href)}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="cb-foot__imprint">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. {t("copyright")}
          </p>
          <p className="cb-foot__built">{keepWhole(t("builtFor"))}</p>
        </div>
      </div>
    </footer>
  );
}
