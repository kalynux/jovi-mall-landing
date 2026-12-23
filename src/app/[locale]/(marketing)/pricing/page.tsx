import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import FaqList from "@/components/marketing/FaqList";
import { formatLimit, PlanGrid, type PlanCopy } from "@/components/marketing/PlanCards";
import VendorKindTabs, { PROVIDER_PLANS_HASH } from "@/components/marketing/VendorKindTabs";
import { ArrowRight } from "lucide-react";
import {
  BackCover,
  CarbonPage,
  Chapter,
  Cover,
  LedgerTable,
  More,
  Note,
  Prose,
  SeeAlso,
  type Party,
} from "@/components/marketing/carbon";
import { breadcrumbJsonLd, offerCatalogJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import {
  fetchCreditCatalog,
  fetchPlansByRole,
  fetchProviderPlans,
  getPlanFacts,
  highlightCodeFor,
  limitsFor,
  type PlanRole,
  type PublicPlan,
} from "@/lib/marketing/plans.api";
import { PRICING_FAQ } from "@/lib/marketing/faq";
import { formatNumber, formatPrice, formatUnitPrice } from "@/lib/marketing/format";
import { stripBidiIsolates } from "@/lib/bidi";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/pricing";

type PageProps = { params: Promise<{ locale: string }> };

// One namespace per file, resolved at the `pages` root rather than per section.
// Several `getTranslations` calls in one module read fine but defeat the editor's
// i18n key resolution, which attributes every `t()` to the last namespace it saw.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });
  const facts = await getPlanFacts(locale);

  return {
    title: t("pricing.metaTitle"),
    description: t("pricing.metaDescription", facts),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("pricing.metaTitle"),
      description: t("pricing.metaDescription", facts),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * Roles in the order the page argues them.
 *
 * `anchor` is spelled out rather than derived from `role` — the other pages
 * already link to `/pricing#agencies`, and `agency + "s"` would quietly break
 * every one of them.
 */
const ROLE_SECTIONS: {
  role: PlanRole & Party;
  anchor: string;
  accent: string;
  nav: "vendors" | "agencies" | "agents";
}[] = [
  { role: "vendor", anchor: "vendors", accent: "role-vendor", nav: "vendors" },
  { role: "agency", anchor: "agencies", accent: "role-agency", nav: "agencies" },
  { role: "agent", anchor: "agents", accent: "role-agent", nav: "agents" },
];

export default async function PricingPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });

  // Both catalogs come off the public API — nothing on this page restates a
  // price the backend did not just give us. Revalidation is set per-fetch to
  // match the endpoint's own five-minute cache; see plans.api.ts.
  const [plansByRole, providerPlans, credits, facts] = await Promise.all([
    fetchPlansByRole(),
    fetchProviderPlans(),
    fetchCreditCatalog(),
    // The sentences around the cards, filled from the same catalogue. They
    // carry no numbers of their own, so an edit reaches them and the cards
    // together. See plan-facts.ts.
    getPlanFacts(locale),
  ]);
  const allPlans = [...Object.values(plansByRole).flat(), ...providerPlans];
  // The switch appears only once a provider tier is on sale. Before that the
  // vendor section is exactly what it always was.
  const showProviders = providerPlans.some((plan) => plan.is_active);
  const revealFirst = credits.actionCosts.listingRevealFirst;
  const revealNext = credits.actionCosts.listingRevealNext;

  const copy: PlanCopy = {
    free: t("plans.free"),
    perTerm: (days: number) => t("plans.perTerm", { days }),
    cta: t("plans.cta"),
    unlimited: t("plans.unlimited"),
    countPhrases: {
      listings: (n: string, count: number) => t("plans.limits.listingsCount", { n, count }),
      // "1 team member", and "No team members" for 0, which is "no staff" here.
      team: (n: string, count: number) => t("plans.limits.teamCount", { n, count }),
    },
    limitLabels: {
      products: t("plans.limits.products"),
      listings: t("plans.limits.listings"),
      storage: t("plans.limits.storage"),
      commission: t("plans.limits.commission"),
      credits: t("plans.limits.credits"),
      openShipments: t("plans.limits.openShipments"),
      concurrentDeliveries: t("plans.limits.concurrentDeliveries"),
      team: t("plans.limits.team"),
    },
  };

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.pricing"), path: PATH },
  ];

  const num = (value: number) => formatNumber(locale, value);
  const price = (value: number, currency: string) => formatPrice(locale, value, currency);

  // Only tiers the catalog will actually sell are described as offers. Marking
  // up an `is_active: false` tier would be structured data for something no
  // endpoint will take money for.
  const offers = allPlans
    .filter((plan) => plan.is_active)
    .map((plan) => ({
      name: plan.name,
      description: describeLimits(plan, copy, num),
      price: plan.price,
      currency: plan.currency,
      category: plan.code,
    }));

  const faqItems = PRICING_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`, facts),
  }));

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(locale, trail), offerCatalogJsonLd(locale, PATH, offers)]} />

      {/* The tariff book. The cover's index tabs open each party's rate page;
          each role's plans are printed on that party's tinted carbon, as rate
          cards laid on it. Every figure on the page is the live catalogue's. */}
      <CarbonPage>
        <Cover
          title={t("pricing.title")}
          lead={t("pricing.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          aside={
            <nav aria-label={t("nav.pricing")}>
              <ul className="mk-tabs">
                {ROLE_SECTIONS.map(({ role, anchor, nav }) => (
                  <li key={role} className={`cb-sheet--${role}`}>
                    <a href={`#${anchor}`}>
                      <i className="cb-swatch" aria-hidden="true" />
                      <span className="mk-tabs__label">{t(`nav.${nav}`)}</span>
                      <ArrowRight className="cb-arrow" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mk-tabs__note">{t("common.currencyNote")}</p>
            </nav>
          }
        />

        <Chapter id="how-we-earn" title={t("pricing.howWeEarn.title")} lead={t("pricing.howWeEarn.lead")} layout="split">
          <dl className="mk-statement">
            {(
              [
                ["commission", t("pricing.howWeEarn.commission.body", facts)],
                ["plans", t("pricing.howWeEarn.plans.body", facts)],
                ["credits", t("pricing.howWeEarn.credits.body")],
                ["delivery", t("pricing.howWeEarn.delivery.body")],
              ] as const
            ).map(([key, body]) => (
              <div key={key}>
                <dt className="cb-display">{t(`pricing.howWeEarn.${key}.title`)}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
          <Note>{t("pricing.howWeEarn.customerNote")}</Note>
        </Chapter>

        {ROLE_SECTIONS.map(({ role, anchor, accent }) => {
          const plans = plansByRole[role];

          const grid = (
            <div className={accent}>
              <PlanGrid
                plans={plans}
                copy={copy}
                formatNumber={num}
                formatPrice={price}
                highlightCode={highlightCodeFor(plans)}
              />
            </div>
          );
          const note = <p className="mk-fine">{t(`pricing.${role}.note`)}</p>;

          if (role === "vendor" && showProviders) {
            return (
              <Chapter
                key={role}
                id={anchor}
                party={role}
                className="mk-band"
                title={t("pricing.vendor.title")}
                // Neutral: the section now holds two kinds of vendor, and the
                // commission sentence is only true of one. It moved into the
                // seller panel below.
                lead={t("pricing.vendorKinds.lead")}
              >
                {/* The hash target sits inside the section, so a link to
                    #service-businesses scrolls here and the switch opens it. */}
                <span id={PROVIDER_PLANS_HASH} className="block scroll-mt-28" aria-hidden="true" />
                <VendorKindTabs
                  question={t("pricing.vendorKinds.question")}
                  newLabel={t("pricing.vendorKinds.new")}
                  labels={{
                    seller: t("pricing.vendorKinds.seller"),
                    provider: t("pricing.vendorKinds.provider"),
                  }}
                  hints={{
                    seller: t("pricing.vendorKinds.sellerHint"),
                    provider: t("pricing.vendorKinds.providerHint"),
                  }}
                  panels={{
                    seller: (
                      <>
                        <p>{t("pricing.vendor.lead", facts)}</p>
                        {grid}
                        {note}
                      </>
                    ),
                    provider: (
                      <>
                        <p>{t("pricing.provider.lead")}</p>
                        <div className={accent}>
                          <PlanGrid
                            plans={providerPlans}
                            copy={copy}
                            formatNumber={num}
                            formatPrice={price}
                            highlightCode={highlightCodeFor(providerPlans)}
                          />
                        </div>
                        {typeof revealFirst === "number" && typeof revealNext === "number" && (
                          <p className="mk-fine">
                            {t("pricing.provider.contactCost", { first: revealFirst, next: revealNext })}
                          </p>
                        )}
                        <p className="mk-fine">{t("pricing.provider.note")}</p>
                      </>
                    ),
                  }}
                />
              </Chapter>
            );
          }

          return (
            <Chapter
              key={role}
              id={anchor}
              party={role}
              className="mk-band"
              // A role with one or two tiers reads them beside its terms rather
              // than leaving most of the band empty.
              layout={plans.filter((plan) => plan.is_active).length < 3 ? "split" : "stack"}
              title={t(`pricing.${role}.title`)}
              lead={t(`pricing.${role}.lead`, facts)}
            >
              {grid}
              {note}
            </Chapter>
          );
        })}

        <Chapter id="credits" title={t("pricing.credits.title")} layout="split">
          <Prose lead paragraphs={[t("pricing.credits.p1", facts), t("pricing.credits.p2", facts)]} />
          <h3 className="cb-display mk-subhead">{t("pricing.credits.packsTitle")}</h3>
          <LedgerTable
            caption={t("pricing.credits.packsCaption")}
            head={[
              t("pricing.credits.creditsHead"),
              t("pricing.credits.priceHead"),
              t("pricing.credits.perCreditHead"),
            ]}
            rows={credits.packs.map((pack) => [
              num(pack.credits),
              price(pack.price, pack.currency),
              formatUnitPrice(locale, pack.price / pack.credits, pack.currency),
            ])}
            pen={[0]}
            num={[1, 2]}
          />
        </Chapter>

        <Chapter id="paying" title={t("pricing.payment.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("pricing.payment.p1"), t("pricing.payment.p2", facts), t("pricing.payment.p3")]}
          />
        </Chapter>

        <Chapter id="questions" title={t("pricing.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/vendors", label: t("nav.vendors"), body: t("pricing.vendor.lead", facts) },
            { href: "/agencies", label: t("nav.agencies"), body: t("pricing.agency.lead") },
            { href: "/agents", label: t("nav.agents"), body: t("pricing.agent.lead") },
          ]}
        />

        <BackCover
          title={t("pricing.cta.title")}
          body={t("pricing.cta.body")}
          finePrint={t("pricing.cta.finePrint", facts)}
          primary={{ href: "/register?role=vendor", label: t("common.ctaVendor") }}
          primaryRole="vendor"
          secondary={{ href: "/faq", label: t("common.ctaFaq") }}
        />
      </CarbonPage>
    </>
  );
}

/**
 * Flat description of a plan's limits, for the structured-data Offer node.
 *
 * Built from the card's own `formatLimit`, so the two cannot disagree. This used
 * to be a second formatter, and it printed storage as a raw byte count and the
 * commission without its percent sign.
 */
function describeLimits(
  plan: PublicPlan,
  copy: PlanCopy,
  num: (value: number) => string
): string {
  return limitsFor(plan)
    .map((spec) => stripBidiIsolates(formatLimit(plan, spec, copy, num)))
    .join(", ");
}
