"use client";

import { publicUrl } from "@/lib/shop/shop.types";
import { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Avatar, Icon, Skeleton, type IconName } from "@/components/shop/ds";
import { ResourceError } from "@/components/shop/account/AccountShell";
import { LanguageSheet } from "@/components/shop/LanguageSheet";
import { useTheme } from "@/lib/theme";
import { useLocale, LOCALES } from "@/lib/i18n-provider";
import { useAuthGuard } from "@/lib/auth/auth.guard";
import { getProfile } from "@/lib/shop/profile.api";
import { useApiResource } from "@/lib/shop/useApiResource";
import { IS_NATIVE_BUILD } from "@/lib/platform";
import { openExternal } from "@/lib/native/links";
import { absoluteUrl } from "@/lib/site";
import type { CustomerProfile } from "@/lib/shop/customer.types";
import { LegalLink } from "@/components/legal/LegalLink";
import type { LegalDoc } from "@/lib/legal";
import { ClosureRequestBanner } from "@/components/shop/account/ClosureRequestBanner";
import { AddYourNameCard } from "@/components/shop/account/AddYourNameCard";

interface MenuRow {
  icon: IconName;
  /**
   * A FULL dotted key, resolved with `tKey` — this table is module-level and
   * there is no render in which to call a hook (LOCALISATION.md § 3). Most of
   * these rows are shop routes, so their names already exist under `shop.nav`
   * rather than needing a second copy in `shop.account`.
   */
  labelKey: string;
  href: string;
  /**
   * Right-hand summary, derived from the real record — never invented.
   *
   * The count and the message that renders it are separate because the message
   * has to agree with its noun: French "Aucune enregistrée" for an address and
   * "Aucun enregistré" for a payment method, and Arabic needs the dual. So the
   * row names its own ICU message in `shop.account` and supplies only `n`.
   */
  count?: { key: string; of: (p: CustomerProfile) => number };
  /**
   * This route is NOT in the app bundle — it lives on the marketing site.
   * Rendered as an in-app browser link on the native target rather than a
   * `<Link>` to a file the static export never wrote.
   */
  offBundle?: boolean;
}

/** Shared by both row renderings below, so the two cannot drift apart. */
const MENU_ROW_STYLE = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "14px",
  borderBottom: "1px solid var(--border-subtle)",
  background: "var(--surface)",
  textDecoration: "none",
} as const;

/** One settings group's card — the same box the Legal list below sits in. */
const MENU_CARD_STYLE = {
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-lg)",
  overflow: "hidden",
  background: "var(--surface)",
} as const;

/*
 * Notifications is deliberately NOT a row here.
 *
 * The bell in the header bar is on every shop screen at every width, badge and
 * all — so a second door to the same inbox, two taps deeper and reachable only
 * from this one screen, was the weaker of the two by every measure. The one
 * thing the row had that the bell does not, an unread count, the bell shows as
 * a dot on the icon itself.
 */
/*
 * Three cards, in this order, each its own bordered box like the Legal list:
 *   1. what you have bought or booked, and who may contact you about it;
 *   2. what the account holds — addresses, wallets, reviews, sign-in, referrals;
 *   3. help and the app's own settings. Language and Dark mode are not rows of
 *      this table (one opens a sheet, the other is a switch), so the render
 *      appends them to the end of this last card.
 * No headings: the groups read on their own, and each one would be a new
 * string in five catalogues for no new information.
 */
const MENU_GROUPS: readonly MenuRow[][] = [
  [
    { icon: "package", labelKey: "shop.nav.titles.orders", href: "/shop/account/orders" },
    { icon: "download", labelKey: "shop.nav.titles.downloads", href: "/shop/account/downloads" },
    { icon: "calendar-clock", labelKey: "shop.nav.titles.bookings", href: "/shop/account/bookings" },
    // Opt-ins given to service listings (api-doc/customer/service-listings.md § 3).
    { icon: "megaphone", labelKey: "shop.nav.titles.businessMessages", href: "/shop/account/business-messages" },
  ],
  [
    {
      icon: "map-pin",
      labelKey: "shop.nav.titles.addresses",
      href: "/shop/account/addresses",
      count: { key: "addressCount", of: (p) => p.savedAddresses.length },
    },
    {
      icon: "wallet",
      labelKey: "shop.nav.titles.paymentMethods",
      href: "/shop/account/payment-methods",
      count: { key: "paymentMethodCount", of: (p) => p.savedPaymentMethods.length },
    },
    { icon: "star", labelKey: "shop.nav.titles.reviews", href: "/shop/account/reviews" },
    { icon: "shield", labelKey: "shop.nav.titles.security", href: "/shop/account/security" },
    { icon: "hand-coins", labelKey: "shop.nav.titles.referrals", href: "/shop/account/referrals" },
  ],
  [
    { icon: "life-buoy", labelKey: "shop.nav.titles.support", href: "/shop/account/support" },
    // Where the shop's help shortcut lives now. It used to be a circle floating
    // over every shop page, which on a phone meant a third hovering control
    // competing with the tab bar and the cards' quick-add buttons — and a
    // settings row is where someone looks for it anyway.
    // `/faq` is a marketing route, not a shop one, so its name is the one row
    // here that `shop.nav` does not already carry.
    { icon: "circle-help", labelKey: "shop.account.helpFaq", href: "/faq", offBundle: true },
  ],
];

export default function AccountPage() {
  const { theme, toggle } = useTheme();
  const { locale, localeLabels } = useLocale();
  const [langOpen, setLangOpen] = useState(false);
  const { status: authStatus } = useAuthGuard();
  const t = useTranslations("shop.account");
  const tError = useTranslations("errors");
  const tLegal = useTranslations("legal");
  // The menu rows name themselves with absolute keys, mostly into `shop.nav`.
  const tKey = useTranslations();

  const profile = useApiResource<CustomerProfile>(() => getProfile());

  const dark = theme === "dark";
  const currentLang =
    localeLabels[locale] ?? LOCALES.find((l) => l.code === locale)?.label ?? "English";

  const loading = authStatus === "loading" || profile.status === "loading";
  const p = profile.data;

  /** `last` drops the row's rule so it does not double the card's own border. */
  const renderRow = (row: MenuRow, last: boolean) => {
    const value = p && row.count ? t(row.count.key, { n: row.count.of(p) }) : "";
    const rowStyle = last ? { ...MENU_ROW_STYLE, borderBottom: "none" } : MENU_ROW_STYLE;

    const body = (
      <>
        <Icon name={row.icon} size={19} style={{ color: "var(--text-muted)" }} />
        <span
          style={{
            flex: 1,
            textAlign: "left",
            fontSize: 14.5,
            fontWeight: 600,
            color: "var(--text-strong)",
          }}
        >
          {tKey(row.labelKey)}
        </span>
        {value && (
          <span className="muted" style={{ fontSize: 12.5 }}>
            {value}
          </span>
        )}
        <Icon
          name={row.offBundle && IS_NATIVE_BUILD ? "external-link" : "chevron-right"}
          size={17}
          style={{ color: "var(--text-subtle)" }}
        />
      </>
    );

    /**
     * "Help & FAQ" points at `/faq`, which is a MARKETING route — and the
     * app bundle is `/shop/**` plus the auth pages and nothing else. A
     * `<Link>` to it inside the app navigates to a file the export never
     * wrote, so the row 404s on a device while working perfectly on the
     * web.
     *
     * So on the native target it opens the real site in the in-app
     * browser instead: a Custom Tab on Android, `SFSafariViewController`
     * on iOS, both with a Done button that comes back. The chevron
     * becomes an external-link glyph so the row says where it goes
     * before it is tapped.
     *
     * `IS_NATIVE_BUILD` is compile-time, so the web build keeps the plain
     * `<Link>` and never loads the browser plugin.
     */
    if (row.offBundle && IS_NATIVE_BUILD) {
      return (
        <button
          key={row.href}
          type="button"
          onClick={() => void openExternal(absoluteUrl(row.href))}
          style={{ ...rowStyle, border: "none", cursor: "pointer" }}
        >
          {body}
        </button>
      );
    }

    return (
      <Link key={row.href} href={row.href} style={rowStyle}>
        {body}
      </Link>
    );
  };

  return (
    <div className="mx-auto max-w-[600px] px-4 py-6 sm:px-6">
      {/* The visible one is in the header bar, along with the overflow menu that
          used to sit beside it here — see `AccountHeaderMenu`. */}
      <h1 className="sr-only">{tKey("shop.nav.tabs.account")}</h1>

      {/* Identity */}
      <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 20 }}>
        {loading ? (
          <>
            <Skeleton width={58} height={58} radius="50%" />
            <div style={{ flex: 1 }}>
              <Skeleton width="55%" height={16} style={{ marginBottom: 7 }} />
              <Skeleton width="70%" height={12} />
            </div>
          </>
        ) : p ? (
          <>
            {publicUrl(p.avatar) ? (
              <Image
                src={publicUrl(p.avatar) as string}
                alt=""
                width={58}
                height={58}
                unoptimized
                style={{ borderRadius: "50%", objectFit: "cover", width: 58, height: 58 }}
              />
            ) : (
              <Avatar name={p.name} size={58} />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "var(--text-strong)" }}>
                {p.name}
              </div>
              <div className="muted" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {[p.phone, p.email].filter(Boolean).join(" · ") || t("noContactDetails")}
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Only while the profile has no name — a former team member who
          became a shopper may arrive without one (O-24). */}
      {p && !p.name?.trim() && <AddYourNameCard onSaved={profile.set} />}

      {/* Renders nothing unless an administrator has asked to close this
          account and the request is still open (ADR-A10). */}
      <ClosureRequestBanner />

      {profile.status === "error" ? (
        <ResourceError
          error={profile.error}
          onRetry={profile.reload}
          fallback={tError("UNKNOWN_ERROR")}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {MENU_GROUPS.map((group, g) => {
            // The last group carries the Language and Dark mode rows after its
            // table rows, so only the other groups end on a table row.
            const settings = g === MENU_GROUPS.length - 1;
            return (
              <div key={group[0].href} style={MENU_CARD_STYLE}>
                {group.map((row, i) => renderRow(row, !settings && i === group.length - 1))}
                {settings && (
                  <>
                    {/* Language.

                        This row used to only *display* the active language and
                        leave the switch to the marketing navbar — which the app
                        bundle does not contain, so in the app it named a setting
                        no shipped screen could change. It opens the picker now. */}
                    <button
                      type="button"
                      onClick={() => setLangOpen(true)}
                      aria-haspopup="dialog"
                      aria-expanded={langOpen}
                      style={{ ...MENU_ROW_STYLE, border: "none", cursor: "pointer" }}
                    >
                      <Icon name="globe" size={19} style={{ color: "var(--text-muted)" }} />
                      <span
                        style={{
                          flex: 1,
                          textAlign: "left",
                          fontSize: 14.5,
                          fontWeight: 600,
                          color: "var(--text-strong)",
                        }}
                      >
                        {t("language")}
                      </span>
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {currentLang}
                      </span>
                      <Icon
                        name="chevron-right"
                        size={17}
                        style={{ color: "var(--text-subtle)" }}
                      />
                    </button>

                    {/* Dark mode — reuses the app-wide ThemeProvider.

                        The only control for it that ships, now that the header's
                        toggle is gone: a switch that restyles the whole app
                        belongs with the other settings, not one mis-tap away on
                        every screen. */}
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px" }}
                    >
                      <Icon name="moon" size={19} style={{ color: "var(--text-muted)" }} />
                      <span
                        style={{
                          flex: 1,
                          fontSize: 14.5,
                          fontWeight: 600,
                          color: "var(--text-strong)",
                        }}
                      >
                        {t("darkMode")}
                      </span>
                      <button
                        onClick={toggle}
                        aria-pressed={dark}
                        aria-label={t("toggleDarkMode")}
                        style={{
                          width: 44,
                          height: 26,
                          borderRadius: 999,
                          border: "none",
                          cursor: "pointer",
                          background: dark ? "var(--brand)" : "var(--gray-300)",
                          position: "relative",
                        }}
                      >
                        <span
                          style={{
                            position: "absolute",
                            top: 3,
                            left: dark ? 21 : 3,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: "#fff",
                            transition: "left .15s",
                            boxShadow: "var(--shadow-sm)",
                          }}
                        />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Legal. Both documents live on the CDN and open in a real browser —
          a Custom Tab in the app — so their "Download PDF" button works. */}
      <p
        className="muted"
        style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", margin: "20px 4px 8px" }}
      >
        {tLegal("sectionTitle")}
      </p>
      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          background: "var(--surface)",
        }}
      >
        {(
          [
            { doc: "legal-centre", label: "legalCentre", icon: "scale" },
            { doc: "terms-of-service", label: "terms", icon: "file-text" },
            { doc: "privacy-policy", label: "privacy", icon: "shield-check" },
            { doc: "returns-refunds-policy", label: "returnsRefunds", icon: "undo-2" },
            { doc: "cookie-policy", label: "cookiePolicy", icon: "cookie" },
          ] as const satisfies readonly { doc: LegalDoc; label: string; icon: IconName }[]
        ).map((row) => (
          <LegalLink key={row.doc} doc={row.doc} style={MENU_ROW_STYLE}>
            <Icon name={row.icon} size={19} style={{ color: "var(--text-muted)" }} />
            <span
              style={{ flex: 1, fontSize: 14.5, fontWeight: 600, color: "var(--text-strong)" }}
            >
              {tLegal(row.label)}
            </span>
            <Icon name="external-link" size={17} style={{ color: "var(--text-subtle)" }} />
          </LegalLink>
        ))}
      </div>

      <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />

      {/* Where "Sign out" and "Close account" went.

          Both are in the overflow menu in the header bar. Closing the account is
          rare, deliberate and close to irreversible, and a red row standing on
          its own under the settings card made it one of the six things this
          screen appears to be for. Sign out is not rare, but it is one mis-tap
          from ending a session — and the menu is where you look for the way out
          of an account anyway. Both ask before they act. */}
      <p className="muted" style={{ textAlign: "center", marginTop: 20 }}>
        {t("tagline")}
      </p>
    </div>
  );
}
