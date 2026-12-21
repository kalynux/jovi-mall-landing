import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import {
  BackCover,
  CarbonPage,
  Chapter,
  Contents,
  Cover,
  Ledger,
  More,
  Prose,
  SeeAlso,
  Ticks,
  type Party,
} from "@/components/marketing/carbon";
import { aboutPageJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/about";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("about.metaTitle"),
    description: t("about.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("about.metaTitle"),
      description: t("about.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/** The four sides, in the order the page's copy names them. */
const SIDES: { party: Party; key: "vendor" | "agency" | "agent" | "customer"; rot: string }[] = [
  { party: "vendor", key: "vendor", rot: "-1deg" },
  { party: "agency", key: "agency", rot: "0.8deg" },
  { party: "agent", key: "agent", rot: "-0.5deg" },
  { party: "customer", key: "customer", rot: "1.1deg" },
];

/**
 * The book's front matter: a contents slip on the cover, the foreword (why we
 * started), the order of operations as a ledger on the cloth, the four copies
 * every order is written in, and the articles the book keeps itself to.
 */
export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const home = await getTranslations({ locale, namespace: "home" });
  const t = await getTranslations({ locale, namespace: "pages" });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.about"), path: PATH },
  ];

  const steps = [1, 2, 3, 4, 5, 6].map((i) => ({
    title: t(`about.how.s${i}Title`),
    body: t(`about.how.s${i}Body`),
  }));

  const beliefs = [1, 2, 3, 4, 5].map((i) => ({
    title: t(`about.beliefs.b${i}Title`),
    body: t(`about.beliefs.b${i}Body`),
  }));

  const practices = [1, 2, 3, 4].map((i) => t(`about.build.i${i}`));

  const contents = [
    { id: "why", label: t("about.why.title") },
    { id: "how", label: t("about.how.title") },
    { id: "here", label: t("about.here.title") },
    { id: "four-sides", label: t("about.foursides.title") },
    { id: "beliefs", label: t("about.beliefs.title") },
    { id: "build", label: t("about.build.title") },
    { id: "now", label: t("about.now.title") },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          aboutPageJsonLd(locale, PATH, t("about.metaDescription")),
        ]}
      />

      <CarbonPage>
        <Cover
          title={t("about.title")}
          lead={t("about.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          aside={<Contents label={t("common.contents")} items={contents} />}
        />

        <Chapter id="why" title={t("about.why.title")} layout="split">
          <Prose
            lead
            paragraphs={[t("about.why.p1"), t("about.why.p2"), t("about.why.p3"), t("about.why.p4")]}
          />
        </Chapter>

        <Chapter id="how" tone="cloth" title={t("about.how.title")} lead={t("about.how.lead")}>
          <Ledger steps={steps} sheet />
        </Chapter>

        <Chapter id="here" title={t("about.here.title")} lead={t("about.here.lead")} layout="split">
          <Prose lead paragraphs={[t("about.here.p1"), t("about.here.p2"), t("about.here.p3")]} />
          <More href="/cameroon">{t("about.here.link")}</More>
        </Chapter>

        <Chapter id="four-sides" title={t("about.foursides.title")} lead={t("about.foursides.lead")}>
          <div className="mk-sides">
            {SIDES.map(({ party, key, rot }) => (
              <article
                key={key}
                className={`cb-sheet cb-sheet--${party} mk-side`}
                style={{ ["--rot" as string]: rot }}
              >
                <span className="cb-tab cb-print">
                  <i className="cb-swatch" aria-hidden="true" />
                  {home(`receipt.copies.${key}`)}
                </span>
                <h3 className="cb-display">{t(`about.foursides.${key}Title`)}</h3>
                <p>{t(`about.foursides.${key}Body`)}</p>
              </article>
            ))}
          </div>
          <p className="mk-fine">{t("about.foursides.note")}</p>
        </Chapter>

        <Chapter id="beliefs" title={t("about.beliefs.title")} lead={t("about.beliefs.lead")}>
          <ol className="mk-articles">
            {beliefs.map((belief, i) => (
              <li key={belief.title}>
                <span className="cb-print mk-articles__n">{t("about.beliefs.meta", { n: i + 1 })}</span>
                <h3 className="cb-display">{belief.title}</h3>
                <p>{belief.body}</p>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="build" title={t("about.build.title")} lead={t("about.build.lead")} layout="split">
          <Ticks items={practices} />
          <p className="mk-fine">{t("about.build.note")}</p>
        </Chapter>

        <Chapter id="now" title={t("about.now.title")} layout="split">
          <Prose lead paragraphs={[t("about.now.p1"), t("about.now.p2"), t("about.now.p3")]} />
          <More href="/pricing">{t("common.ctaPricing")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/cameroon", label: t("nav.cameroon"), body: t("country.lead") },
            { href: "/careers", label: t("nav.careers"), body: t("careers.relatedBody") },
            { href: "/contact", label: t("nav.contact"), body: t("contact.relatedBody") },
          ]}
        />

        <BackCover
          title={t("about.cta.title")}
          body={t("about.cta.body")}
          finePrint={t("about.cta.finePrint")}
          primary={{ href: "/vendors", label: t("common.ctaVendor") }}
          secondary={{ href: "/contact", label: t("about.cta.secondary") }}
        />
      </CarbonPage>
    </>
  );
}
