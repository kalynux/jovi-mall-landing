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
  LedgerTable,
  More,
  Prose,
} from "@/components/marketing/carbon";
import { breadcrumbJsonLd, serviceAreaJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { CITIES, REGIONS, cityPath } from "@/lib/marketing/geo";
import { COUNTRY_FAQ } from "@/lib/marketing/faq";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/cameroon";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("country.metaTitle"),
    description: t("country.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("country.metaTitle"),
      description: t("country.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * The register of places. Coverage is a ruled table of the ten regions with
 * their capitals in pen; the cities that have a page of their own are entered
 * in a register laid on the cloth, each row a link to that city's page.
 */
export default async function CameroonPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.cameroon"), path: PATH },
  ];

  const faqItems = COUNTRY_FAQ.map((id) => ({
    id,
    question: t(`faq.q.${id}.q`),
    answer: t(`faq.q.${id}.a`),
  }));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          serviceAreaJsonLd(
            locale,
            PATH,
            { type: "Country", name: t("nav.cameroon") },
            { name: t("country.metaTitle"), description: t("country.metaDescription") }
          ),
        ]}
      />

      <CarbonPage>
        <Cover
          title={t("country.title")}
          lead={t("country.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          actions={
            <a href="#cities" className="cb-link">
              {t("country.cities.title")}
              <ArrowRight className="cb-arrow h-4 w-4" aria-hidden="true" />
            </a>
          }
        />

        <Chapter id="why" title={t("country.why.title")} layout="split">
          <Prose lead paragraphs={[t("country.why.p1"), t("country.why.p2"), t("country.why.p3")]} />
        </Chapter>

        <Chapter id="coverage" title={t("country.coverage.title")} lead={t("country.coverage.lead")} layout="split">
          <LedgerTable
            caption={t("country.coverage.title")}
            head={[t("country.coverage.regionLabel"), t("country.coverage.capitalLabel")]}
            rows={REGIONS.map((region) => [t(`regions.${region.key}`), region.capital])}
            pen={[1]}
          />
          <p className="mk-fine">{t("country.coverage.note")}</p>
        </Chapter>

        <Chapter id="payments" title={t("country.payments.title")}>
          <Entries
            columns={2}
            items={[
              { title: t("country.payments.mobileTitle"), body: t("country.payments.mobileBody") },
              { title: t("country.payments.cardTitle"), body: t("country.payments.cardBody") },
              { title: t("country.payments.codTitle"), body: t("country.payments.codBody") },
              { title: t("country.payments.currencyTitle"), body: t("country.payments.currencyBody") },
            ]}
          />
        </Chapter>

        <Chapter id="cities" tone="cloth" title={t("country.cities.title")} lead={t("country.cities.lead")}>
          <div className="cb-sheet mk-sheet">
            <ul className="mk-register">
              {CITIES.map((city) => (
                <li key={city.slug}>
                  <Link href={cityPath(city.slug)}>
                    <span className="cb-print mk-register__region">{t(`regions.${city.region}`)}</span>
                    <span className="cb-display mk-register__city">{city.name}</span>
                    <span className="mk-register__lead">{t(`cities.${city.slug}.lead`)}</span>
                    <ArrowRight className="cb-arrow" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Chapter>

        <Chapter id="questions" title={t("country.faqTitle")}>
          <FaqList items={faqItems} variant="carbon" />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <BackCover
          title={t("country.cta.title")}
          body={t("country.cta.body")}
          finePrint={t("country.cta.finePrint")}
          primary={{ href: "/register?role=vendor", label: t("common.ctaVendor") }}
          primaryRole="vendor"
          secondary={{ href: "/agencies", label: t("common.ctaAgency") }}
        />
      </CarbonPage>
    </>
  );
}
