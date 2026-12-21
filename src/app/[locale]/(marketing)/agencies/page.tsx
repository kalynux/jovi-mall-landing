import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import FaqList from "@/components/marketing/FaqList";
import {
  BackCover,
  CarbonPage,
  Chapter,
  Cover,
  Entries,
  More,
  Note,
  PartyCopy,
  Prose,
  Requirements,
  SeeAlso,
} from "@/components/marketing/carbon";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import { LegalLink } from "@/components/legal/LegalLink";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { AGENCY_FAQ } from "@/lib/marketing/faq";
import { getPlanFacts } from "@/lib/marketing/plans.api";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/agencies";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("agencies.metaTitle"),
    description: t("agencies.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("agencies.metaTitle"),
      description: t("agencies.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * The agency's copy: printed on the sky-blue carbon in the agency's ink. The
 * page argues from money first (where the fee comes from, with the cash-on-
 * delivery caveat slipped in as a pen note), then lays what an agency runs on
 * the cloth as one sheet of entries.
 */
export default async function AgenciesPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  // The other namespaces first: the editor's i18n lookup reads each `t()` against
  // the last namespace declared, and `t` carries nearly every key here.
  const home = await getTranslations({ locale, namespace: "home" });
  const role = await getTranslations({ locale, namespace: "agency" });
  const t = await getTranslations({ locale, namespace: "pages" });
  // The free tier's shipment and storage figures come from the live catalogue — see plan-facts.ts.
  const facts = await getPlanFacts(locale);

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.agencies"), path: PATH },
  ];

  const capabilities = [1, 2, 3, 4, 5, 6].map((i) => ({
    title: t(`agencies.run.i${i}Title`),
    body: t(`agencies.run.i${i}Body`),
  }));

  const start = [1, 2, 3, 4].map((i) => t(`agencies.start.i${i}`));

  const faqItems = AGENCY_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`, facts),
  }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, trail)} />

      <CarbonPage party="agency">
        <Cover
          title={t("agencies.title")}
          lead={t("agencies.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          actions={
            <>
              <RoleCtaButton
                role="agency"
                fallbackLabel={t("common.ctaAgency")}
                variant="ink"
                size="md"
                showArrow
                className="mk-btn-paper"
              />
              <Link href="/pricing#agencies" className="cb-link">
                {t("common.ctaPricing")}
                <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          }
          aside={
            <PartyCopy
              party="agency"
              tab={home("receipt.copies.agency")}
              lines={(["dispatch", "tracking", "payout"] as const).map((k) => ({
                title: role(`benefits.${k}`),
              }))}
              keepsLabel={home("copies.keepsLabel")}
              keeps={home("copies.keepsAgency")}
              stamp={home("ledger.status.s4")}
            />
          }
        />

        <Chapter id="money" title={t("agencies.money.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("agencies.money.p1"), t("agencies.money.p2"), t("agencies.money.p3")]}
          />
          <Note>{t("agencies.money.codNote")}</Note>
        </Chapter>

        <Chapter id="what-you-run" tone="cloth" title={t("agencies.run.title")}>
          <div className="cb-sheet mk-sheet">
            <Entries items={capabilities} columns={2} />
          </div>
        </Chapter>

        <Chapter id="capacity" title={t("agencies.capacity.title")} layout="split">
          <Prose lead paragraphs={[t("agencies.capacity.p1", facts), t("agencies.capacity.p2")]} />
          <More href="/pricing#agencies">{t("common.ctaPricing")}</More>
        </Chapter>

        <Chapter id="start" title={t("agencies.start.title")} layout="split">
          <Requirements items={start}>
            {t.rich("agencies.start.legal", {
              agreement: (chunks) => <LegalLink doc="delivery-partner-agreement">{chunks}</LegalLink>,
            })}
          </Requirements>
        </Chapter>

        <Chapter id="questions" title={t("agencies.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/agents", label: t("nav.agents"), body: t("pricing.agent.lead") },
            { href: "/pricing", label: t("nav.pricing"), body: t("pricing.agency.lead") },
            { href: "/cameroon", label: t("nav.cameroon"), body: t("country.lead") },
          ]}
        />

        <BackCover
          title={t("agencies.cta.title")}
          body={t("agencies.cta.body", facts)}
          finePrint={t("agencies.cta.finePrint", facts)}
          primary={{ href: "/register?role=agency", label: t("common.ctaAgency") }}
          primaryRole="agency"
          secondary={{ href: "/pricing", label: t("common.ctaPricing") }}
        />
      </CarbonPage>
    </>
  );
}
