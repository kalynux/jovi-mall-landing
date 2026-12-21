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
  Ledger,
  More,
  PartyCopy,
  Prose,
  Requirements,
  SeeAlso,
  Ticks,
} from "@/components/marketing/carbon";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import { LegalLink } from "@/components/legal/LegalLink";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { VENDOR_FAQ } from "@/lib/marketing/faq";
import { getPlanFacts } from "@/lib/marketing/plans.api";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/vendors";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });
  const facts = await getPlanFacts(locale);

  return {
    title: t("vendors.metaTitle"),
    description: t("vendors.metaDescription", facts),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("vendors.metaTitle"),
      description: t("vendors.metaDescription", facts),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * The vendor's copy of the book: the whole page is printed on the vendor's
 * mint carbon, every accent in the vendor's ink. The cover carries the copy
 * the home page hands the vendor; the six steps are entered as a ledger laid on
 * the cloth; what you need to start is a slip with boxes left to tick.
 */
export default async function VendorsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  // The other namespaces first: the editor's i18n lookup reads each `t()` against
  // the last namespace declared, and `t` carries nearly every key here.
  const home = await getTranslations({ locale, namespace: "home" });
  const role = await getTranslations({ locale, namespace: "vendor" });
  const t = await getTranslations({ locale, namespace: "pages" });
  // The Starter/Growth/Business figures in the cost section and the FAQ come
  // from the live catalogue — see plan-facts.ts.
  const facts = await getPlanFacts(locale);

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.vendors"), path: PATH },
  ];

  const steps = [1, 2, 3, 4, 5, 6].map((i) => ({
    title: t(`vendors.how.s${i}Title`),
    body: t(`vendors.how.s${i}Body`),
  }));

  const included = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => t(`vendors.included.i${i}`));
  const start = [1, 2, 3, 4].map((i) => t(`vendors.start.i${i}`));

  const faqItems = VENDOR_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`, facts),
  }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, trail)} />

      <CarbonPage party="vendor">
        <Cover
          title={t("vendors.title")}
          lead={t("vendors.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          actions={
            <>
              <RoleCtaButton
                role="vendor"
                fallbackLabel={t("common.ctaVendor")}
                variant="ink"
                size="md"
                showArrow
                className="mk-btn-paper"
              />
              <Link href="/pricing#vendors" className="cb-link">
                {t("common.ctaPricing")}
                <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          }
          aside={
            <PartyCopy
              party="vendor"
              tab={home("receipt.copies.vendor")}
              lines={(["upload", "ai", "revenue"] as const).map((k) => ({
                title: role(`steps.${k}Title`),
                body: role(`steps.${k}Desc`),
              }))}
              keepsLabel={home("copies.keepsLabel")}
              keeps={home("copies.keepsVendor")}
              stamp={home("ledger.status.s6")}
            />
          }
        />

        <Chapter id="problem" title={t("vendors.problem.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("vendors.problem.p1"), t("vendors.problem.p2"), t("vendors.problem.p3")]}
          />
        </Chapter>

        <Chapter id="how-it-works" tone="cloth" title={t("vendors.how.title")} lead={t("vendors.how.lead")}>
          <Ledger steps={steps} sheet />
        </Chapter>

        <Chapter id="included" title={t("vendors.included.title")}>
          <Ticks items={included} columns={2} />
        </Chapter>

        <Chapter id="cost" title={t("vendors.cost.title")} layout="split">
          <Prose lead paragraphs={[t("vendors.cost.p1", facts), t("vendors.cost.p2", facts)]} />
          <More href="/pricing#vendors">{t("common.ctaPricing")}</More>
        </Chapter>

        <Chapter id="start" title={t("vendors.start.title")} lead={t("vendors.start.lead")} layout="split">
          <Requirements items={start}>
            {t.rich("vendors.start.legal", {
              seller: (chunks) => <LegalLink doc="seller-agreement">{chunks}</LegalLink>,
              prohibited: (chunks) => <LegalLink doc="prohibited-items-policy">{chunks}</LegalLink>,
            })}
          </Requirements>
        </Chapter>

        <Chapter id="questions" title={t("vendors.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/pricing", label: t("nav.pricing"), body: t("pricing.vendor.lead", facts) },
            { href: "/agencies", label: t("nav.agencies"), body: t("pricing.agency.lead") },
            { href: "/cameroon", label: t("nav.cameroon"), body: t("country.lead") },
          ]}
        />

        <BackCover
          title={t("vendors.cta.title")}
          body={t("vendors.cta.body")}
          finePrint={t("vendors.cta.finePrint", facts)}
          primary={{ href: "/register?role=vendor", label: t("common.ctaVendor") }}
          primaryRole="vendor"
          secondary={{ href: "/pricing", label: t("common.ctaPricing") }}
        />
      </CarbonPage>
    </>
  );
}
