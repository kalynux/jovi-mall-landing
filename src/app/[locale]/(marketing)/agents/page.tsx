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
} from "@/components/marketing/carbon";
import RoleCtaButton from "@/components/ui/RoleCtaButton";
import { LegalLink } from "@/components/legal/LegalLink";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { AGENT_FAQ } from "@/lib/marketing/faq";
import { getPlanFacts } from "@/lib/marketing/plans.api";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/agents";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("agents.metaTitle"),
    description: t("agents.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("agents.metaTitle"),
      description: t("agents.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * The agent's copy, on the canary carbon. An agent's day is a run of steps,
 * so the page opens on them: six entries with their numbers hanging in the
 * margin. What a delivery pays is then set on the cloth, large, because it is
 * the question every agent arrives with.
 */
export default async function AgentsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  // The other namespaces first: the editor's i18n lookup reads each `t()` against
  // the last namespace declared, and `t` carries nearly every key here.
  const home = await getTranslations({ locale, namespace: "home" });
  const role = await getTranslations({ locale, namespace: "agent" });
  const t = await getTranslations({ locale, namespace: "pages" });
  // The free tier's delivery cap comes from the live catalogue — see plan-facts.ts.
  const facts = await getPlanFacts(locale);

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.agents"), path: PATH },
  ];

  const steps = [1, 2, 3, 4, 5, 6].map((i) => ({
    title: t(`agents.how.s${i}Title`),
    body: t(`agents.how.s${i}Body`),
  }));

  const start = [1, 2, 3, 4].map((i) => t(`agents.start.i${i}`));

  const faqItems = AGENT_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`, facts),
  }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, trail)} />

      <CarbonPage party="agent">
        <Cover
          title={t("agents.title")}
          lead={t("agents.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          actions={
            <>
              {/* Opens the app dialog rather than navigating; see RoleCtaButton. */}
              <RoleCtaButton
                role="agent"
                fallbackLabel={t("common.ctaAgent")}
                variant="ink"
                size="md"
                showArrow
                className="mk-btn-paper"
              />
              <Link href="/pricing#agents" className="cb-link">
                {t("common.ctaPricing")}
                <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          }
          aside={
            <PartyCopy
              party="agent"
              tab={home("receipt.copies.agent")}
              lines={(["01", "02", "03"] as const).map((n) => ({
                title: role(`steps.step${n}Title`),
                body: role(`steps.step${n}Desc`),
              }))}
              keepsLabel={home("copies.keepsLabel")}
              keeps={home("copies.keepsAgent")}
              stamp={home("ledger.status.s5")}
            />
          }
        />

        <Chapter id="how-it-works" title={t("agents.how.title")}>
          <Ledger steps={steps} hang />
        </Chapter>

        <Chapter id="earnings" tone="cloth" title={t("agents.earnings.title")}>
          <Prose
            lead
            paragraphs={[t("agents.earnings.p1"), t("agents.earnings.p2"), t("agents.earnings.p3")]}
          />
        </Chapter>

        <Chapter id="capacity" title={t("agents.capacity.title")} layout="split">
          <Prose lead paragraphs={[t("agents.capacity.p1", facts), t("agents.capacity.p2")]} />
          <More href="/pricing#agents">{t("common.ctaPricing")}</More>
        </Chapter>

        <Chapter id="start" title={t("agents.start.title")} layout="split">
          <Requirements items={start}>
            {t.rich("agents.start.legal", {
              agreement: (chunks) => <LegalLink doc="delivery-partner-agreement">{chunks}</LegalLink>,
            })}
          </Requirements>
        </Chapter>

        <Chapter id="questions" title={t("agents.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/agencies", label: t("nav.agencies"), body: t("pricing.agency.lead") },
            { href: "/pricing", label: t("nav.pricing"), body: t("pricing.agent.lead") },
            { href: "/cameroon", label: t("nav.cameroon"), body: t("country.lead") },
          ]}
        />

        <BackCover
          title={t("agents.cta.title")}
          body={t("agents.cta.body")}
          finePrint={t("agents.cta.finePrint", facts)}
          primary={{ href: "/register?role=agent", label: t("common.ctaAgent") }}
          primaryRole="agent"
          secondary={{ href: "/agencies", label: t("nav.agencies") }}
        />
      </CarbonPage>
    </>
  );
}
