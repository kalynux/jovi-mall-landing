import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import { BackCover, CarbonPage, Chapter, Cover, More, Prose } from "@/components/marketing/carbon";
import { breadcrumbJsonLd, serviceAreaJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { CITIES, cityPath, findCity, findRegion } from "@/lib/marketing/geo";
import { getPlanFacts } from "@/lib/marketing/plans.api";
import { SHARE_IMAGES } from "@/lib/seo/share";

type PageProps = { params: Promise<{ locale: string; city: string }> };

/**
 * Prerenders every city in the registry, in every locale. Combined with the
 * parent [locale] segment's own params, that is 5 cities × 5 languages — small
 * enough to build statically, which is what makes these cheap to serve on the
 * connections they are written for.
 */
export function generateStaticParams() {
  return CITIES.map((city) => ({ city: city.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, city: slug } = await params;
  if (!isLocale(locale)) notFound();
  const city = findCity(slug);
  if (!city) notFound();

  const t = await getTranslations({ locale, namespace: "pages" });
  const region = t(`regions.${city.region}`);
  const path = cityPath(city.slug);

  return {
    title: t("city.metaTitlePattern", { city: city.name }),
    description: t("city.metaDescriptionPattern", { city: city.name, region }),
    alternates: localeAlternates(locale, path),
    openGraph: {
      title: t("city.metaTitlePattern", { city: city.name }),
      description: t("city.metaDescriptionPattern", { city: city.name, region }),
      url: localePath(locale, path),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * One entry in the register of places. The cover carries the city's region
 * slip, stamped with the city's name and listing the towns the same
 * registration reaches; the rest of the page is the platform's answer for
 * that place, and the other entries in the register.
 */
export default async function CityPage({ params }: PageProps) {
  const { locale, city: slug } = await params;
  if (!isLocale(locale)) notFound();
  const city = findCity(slug);
  if (!city) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });
  const region = t(`regions.${city.region}`);
  const path = cityPath(city.slug);
  // Starter's and the agency free tier's figures come from the live catalogue —
  // see plan-facts.ts.
  const facts = await getPlanFacts(locale);

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.cameroon"), path: "/cameroon" },
    { name: city.name, path },
  ];

  const others = CITIES.filter((other) => other.slug !== city.slug);
  const regionTowns = findRegion(city.region).towns;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          serviceAreaJsonLd(
            locale,
            path,
            { type: "City", name: city.name, containedIn: region },
            {
              name: t("city.metaTitlePattern", { city: city.name }),
              description: t("city.metaDescriptionPattern", { city: city.name, region }),
            }
          ),
        ]}
      />

      <CarbonPage>
        <Cover
          title={t("city.titlePattern", { city: city.name })}
          lead={t(`cities.${city.slug}.lead`)}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          aside={
            <div className="cb-sheet mk-region">
              <span className="cb-stamp is-landing" aria-hidden="true">
                {city.name}
              </span>
              <dl>
                <dt className="cb-print">{t("city.regionLabel")}</dt>
                <dd className="cb-display">{region}</dd>
                <dd className="cb-pen">{regionTowns.join(" · ")}</dd>
              </dl>
            </div>
          }
        />

        {/* The city-specific half: what is true about commerce here, and why it
            changes the calculation. Everything below it is the platform answer. */}
        <Chapter id="context" title={t("city.contextTitle", { city: city.name })} layout="split">
          <Prose lead paragraphs={[t(`cities.${city.slug}.context`), t(`cities.${city.slug}.angle`)]} />
        </Chapter>

        <Chapter id="selling" title={t("city.sellingTitle", { city: city.name })} layout="split">
          <Prose lead paragraphs={[t("city.sellingP1"), t("city.sellingP2", facts)]} />
          <More href="/vendors">{t("nav.vendors")}</More>
        </Chapter>

        <Chapter id="delivery" title={t("city.deliveryTitle", { city: city.name })} layout="split">
          <Prose lead paragraphs={[t("city.deliveryP1", { city: city.name, region }), t("city.deliveryP2")]} />
        </Chapter>

        <Chapter id="deliver-here" tone="cloth" title={t("city.opportunityTitle", { city: city.name })}>
          <Prose lead paragraphs={[t("city.opportunityBody", { ...facts, region })]} />
          {/* Coverage is registered per region, so the towns beside this city are
              part of the same registration — a real statement about reach rather
              than a keyword list. */}
          <p className="mk-fine">
            {t("city.regionReach", {
              region,
              towns: regionTowns.join(", "),
            })}
          </p>
          <More href="/agencies">{t("nav.agencies")}</More>
        </Chapter>

        <Chapter id="elsewhere" title={t("city.relatedTitle")}>
          <ul className="mk-index mk-index--places">
            {[...others.map((other) => ({ href: cityPath(other.slug), label: other.name })), { href: "/cameroon", label: t("nav.cameroon") }].map(
              (link) => (
                <li key={link.href}>
                  <Link href={link.href} className="mk-index__link">
                    <span className="cb-display mk-index__label">{link.label}</span>
                    <span className="mk-dots" aria-hidden="true" />
                    <ArrowRight className="cb-arrow mk-index__arrow" aria-hidden="true" />
                  </Link>
                </li>
              )
            )}
          </ul>
        </Chapter>

        <BackCover
          title={t("city.ctaTitle", { city: city.name })}
          body={t("city.ctaBody")}
          finePrint={t("city.ctaFinePrint")}
          primary={{ href: "/register?role=vendor", label: t("common.ctaVendor") }}
          primaryRole="vendor"
          secondary={{ href: "/pricing", label: t("common.ctaPricing") }}
        />
      </CarbonPage>
    </>
  );
}
