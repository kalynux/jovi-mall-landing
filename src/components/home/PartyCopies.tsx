"use client";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import ChatAppLogo from "@/components/brand/ChatAppLogo";
import { buildWhatsAppUrl } from "@/lib/constants";
import { useInkReveal } from "./useInkReveal";

/**
 * The four copies, laid out on the cover. This is the section that answers
 * "who is this for, and what is Wi-Mall in it": the original is the
 * customer's; the vendor, the delivery agency and the agent each keep a tinted
 * copy of the same order; Wi-Mall is the book, a party to none of them.
 *
 * Each sheet keeps the id its old section had (#customers, #vendors, …), so
 * every existing `/#vendors`-style link still lands on the right thing. All
 * the role copy is the existing `customer` / `vendor` / `agency` / `agent`
 * catalogue; only the "keeps" line and the section intro are new.
 */

type CopyRole = "vendor" | "agency" | "agent";

const COPY_ROLES: {
  role: CopyRole;
  id: string;
  href: "/vendors" | "/agencies" | "/agents";
  rot: string;
  lines: [string, string][];
}[] = [
  {
    role: "vendor",
    id: "vendors",
    href: "/vendors",
    rot: "-0.7deg",
    lines: [
      ["steps.uploadTitle", "steps.uploadDesc"],
      ["steps.aiTitle", "steps.aiDesc"],
      ["steps.revenueTitle", "steps.revenueDesc"],
    ],
  },
  {
    role: "agency",
    id: "agencies",
    href: "/agencies",
    rot: "0.6deg",
    // The agency's catalogue has its points as one-liners, not title + body.
    lines: [
      ["benefits.dispatch", ""],
      ["benefits.tracking", ""],
      ["benefits.payout", ""],
    ],
  },
  {
    role: "agent",
    id: "agents",
    href: "/agents",
    rot: "-0.4deg",
    lines: [
      ["steps.step01Title", "steps.step01Desc"],
      ["steps.step02Title", "steps.step02Desc"],
      ["steps.step03Title", "steps.step03Desc"],
    ],
  },
];

const KEEPS = { vendor: "keepsVendor", agency: "keepsAgency", agent: "keepsAgent" } as const;

export default function PartyCopies() {
  const c = useTranslations("home.copies");
  const r = useTranslations("home.receipt.copies");
  const customer = useTranslations("customer");
  const hero = useTranslations("hero");
  const reveal = useInkReveal<HTMLDivElement>();

  return (
    <section id="roles" className="cb-cloth cb-section" aria-labelledby="copies-title">
      <div className="cb-wrap">
        <header className="cb-sechead--split">
          <h2 id="copies-title" className="cb-display cb-h2">
            {c("title1")} <em className="cb-hl">{c("title2")}</em>
          </h2>
          <p className="cb-lede">{c("intro")}</p>
        </header>

        <div className="cb-copies" {...reveal}>
          {/* The original: the customer's. */}
          <article
            id="customers"
            aria-labelledby="customers-title"
            className="cb-sheet cb-sheet--customer cb-copy cb-copy--original cb-rise"
            style={{ ["--rot" as string]: "0.4deg", ["--i" as string]: 0 }}
          >
            <span className="cb-tab cb-print">
              <i className="cb-swatch" aria-hidden="true" />
              {r("customer")}
            </span>
            <div>
              <h3 id="customers-title" className="cb-display cb-copy__title">
                {customer("title1")} <em>{customer("title2")}</em>
              </h3>
              <p className="cb-copy__sub">{customer("subtitle")}</p>
              <p className="cb-copy__keeps">
                <span className="cb-print">{c("keepsLabel")}</span>
                <span className="cb-pen">{c("keepsCustomer")}</span>
              </p>
              <div className="cta-row cb-copy__actions">
                <a
                  href={buildWhatsAppUrl(hero("ctaWhatsappPrefill"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cb-btn cb-btn--wa"
                >
                  <ChatAppLogo app="whatsapp" className="h-9 w-9 shrink-0" />
                  {customer("whatsapp.cta")}
                </a>
                <Link href="/customers" className="cb-link">
                  {c("customerLink")}
                  <ArrowRight className="cb-arrow h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <ul className="cb-copy__lines cb-ruled">
              {(["chat", "instant", "delivery"] as const).map((k) => (
                <li key={k}>
                  <strong>{customer(`benefits.${k}Title`)}</strong>
                  <span>{customer(`benefits.${k}Desc`)}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* The three carbon copies. */}
          <div className="cb-copies__row">
            {COPY_ROLES.map((cr, i) => (
              <CopySheet key={cr.role} {...cr} index={i + 1} tab={r(cr.role)} keepsLabel={c("keepsLabel")} keeps={c(KEEPS[cr.role])} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CopySheet({
  role,
  id,
  href,
  rot,
  lines,
  index,
  tab,
  keepsLabel,
  keeps,
}: (typeof COPY_ROLES)[number] & { index: number; tab: string; keepsLabel: string; keeps: string }) {
  // One namespace per role; the keys in `lines` are that namespace's own.
  const t = useTranslations(role) as unknown as (key: string) => string;
  const titleId = `${id}-title`;

  return (
    <article
      id={id}
      aria-labelledby={titleId}
      className={`cb-sheet cb-sheet--${role} cb-copy cb-rise`}
      style={{ ["--rot" as string]: rot, ["--i" as string]: index }}
    >
      <span className="cb-tab cb-print">
        <i className="cb-swatch" aria-hidden="true" />
        {tab}
      </span>
      <h3 id={titleId} className="cb-display cb-copy__title">
        {t("title1")} <em>{t("title2")}</em>
        {role === "agent" ? <> {t("title3")}</> : null}
      </h3>
      <p className="cb-copy__sub">{t("subtitle")}</p>
      <ul className="cb-copy__lines cb-ruled">
        {lines.map(([title, desc]) => (
          <li key={title}>
            <strong>{t(title)}</strong>
            {desc ? <span>{t(desc)}</span> : null}
          </li>
        ))}
      </ul>
      <p className="cb-copy__keeps">
        <span className="cb-print">{keepsLabel}</span>
        <span className="cb-pen">{keeps}</span>
      </p>
      <div className="cta-row cb-copy__actions">
        <RoleCtaButton role={role} fallbackLabel={t("ctaPrimary")} variant="ink" size="md" showArrow />
        <Link href={href} className="cb-link">
          {t("ctaSecondary")}
          <ArrowRight className="cb-arrow h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
