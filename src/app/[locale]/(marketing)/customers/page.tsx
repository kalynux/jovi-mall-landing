import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import FaqList from "@/components/marketing/FaqList";
import ChatAppLogo from "@/components/brand/ChatAppLogo";
import {
  BackCover,
  CarbonPage,
  Chapter,
  Cover,
  Entries,
  Ledger,
  More,
  Note,
  PartyCopy,
  Prose,
  Requirements,
  SeeAlso,
  Ticks,
} from "@/components/marketing/carbon";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { CUSTOMER_FAQ } from "@/lib/marketing/faq";
import { buildWhatsAppUrl } from "@/lib/constants";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/customers";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("customers.metaTitle"),
    description: t("customers.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("customers.metaTitle"),
      description: t("customers.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * The customer's copy is the original: the white top sheet, as on the home
 * page. The one action on this page is the chat itself, so the cover opens
 * with it and the back cover closes with it.
 */
export default async function CustomersPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  // The other namespaces first: the editor's i18n lookup reads each `t()` against
  // the last namespace declared, and `t` carries nearly every key here.
  const home = await getTranslations({ locale, namespace: "home" });
  const tc = await getTranslations({ locale, namespace: "customer" });
  const t = await getTranslations({ locale, namespace: "pages" });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.customers"), path: PATH },
  ];

  const steps = [1, 2, 3, 4, 5, 6].map((i) => ({
    title: t(`customers.how.s${i}Title`),
    body: t(`customers.how.s${i}Body`),
  }));

  const asks = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => t(`customers.ask.i${i}`));
  const need = [1, 2, 3, 4].map((i) => t(`customers.need.i${i}`));

  const faqItems = CUSTOMER_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`),
  }));

  // The one action on this page. Unlike the other three roles there is no
  // registration form to send anyone to — the buying side has no account — so
  // every CTA here is the same translated deep link into the bot.
  const waUrl = buildWhatsAppUrl(tc("whatsapp.previewUserMsg"));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, trail)} />

      <CarbonPage party="customer">
        <Cover
          title={t("customers.title")}
          lead={t("customers.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          // The other role pages open on a registration button. This one opens
          // on the chat: a reader who arrived on "buy X in Douala" is one tap
          // from the thing the page is describing, with no form in between.
          actions={
            <>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="cb-btn cb-btn--wa">
                <ChatAppLogo app="whatsapp" className="h-9 w-9 shrink-0" />
                {t("common.ctaCustomer")}
              </a>
              <a href="#how-it-works" className="cb-link">
                {t("common.ctaHowItWorks")}
                <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
              </a>
            </>
          }
          aside={
            <PartyCopy
              party="customer"
              tab={home("receipt.copies.customer")}
              lines={(["chat", "instant", "delivery"] as const).map((k) => ({
                title: tc(`benefits.${k}Title`),
                body: tc(`benefits.${k}Desc`),
              }))}
              keepsLabel={home("copies.keepsLabel")}
              keeps={home("copies.keepsCustomer")}
              stamp={home("ledger.status.s5")}
            />
          }
        />

        <Chapter id="problem" title={t("customers.problem.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("customers.problem.p1"), t("customers.problem.p2"), t("customers.problem.p3")]}
          />
        </Chapter>

        <Chapter id="how-it-works" tone="cloth" title={t("customers.how.title")} lead={t("customers.how.lead")}>
          <Ledger steps={steps} sheet />
        </Chapter>

        <Chapter id="ask" title={t("customers.ask.title")} lead={t("customers.ask.lead")}>
          <Ticks items={asks} columns={2} />
        </Chapter>

        <Chapter id="pay" title={t("customers.pay.title")} lead={t("customers.pay.lead")} layout="split">
          <Entries
            items={[
              { title: t("customers.pay.mobileTitle"), body: t("customers.pay.mobileBody") },
              { title: t("customers.pay.cardTitle"), body: t("customers.pay.cardBody") },
              { title: t("customers.pay.codTitle"), body: t("customers.pay.codBody") },
            ]}
          />
          <Note>{t("common.currencyNote")}</Note>
        </Chapter>

        <Chapter id="delivery" title={t("customers.delivery.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("customers.delivery.p1"), t("customers.delivery.p2"), t("customers.delivery.p3")]}
          />
          <More href="/cameroon">{t("customers.delivery.link")}</More>
        </Chapter>

        <Chapter id="cost" title={t("customers.cost.title")} layout="split">
          <Prose lead paragraphs={[t("customers.cost.p1"), t("customers.cost.p2")]} />
          <More href="/pricing">{t("common.ctaPricing")}</More>
        </Chapter>

        <Chapter id="need" title={t("customers.need.title")} lead={t("customers.need.lead")} layout="split">
          <Requirements items={need} />
        </Chapter>

        <Chapter id="questions" title={t("customers.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/cameroon", label: t("nav.cameroon"), body: t("country.lead") },
            { href: "/faq", label: t("nav.faq"), body: t("faq.lead") },
            { href: "/vendors", label: t("nav.vendors"), body: t("customers.sellToo") },
          ]}
        />

        <BackCover
          title={t("customers.cta.title")}
          body={t("customers.cta.body")}
          finePrint={t("customers.cta.finePrint")}
          primary={{ href: waUrl, label: t("common.ctaCustomer") }}
          secondary={{ href: "/faq", label: t("common.ctaFaq") }}
        />
      </CarbonPage>
    </>
  );
}
