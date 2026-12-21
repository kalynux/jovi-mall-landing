import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import { CarbonPage, Chapter, Cover, Ledger } from "@/components/marketing/carbon";
import AppDownloadLinks from "@/components/apps/AppDownloadLinks";
import { AgentReferralCodeFromUrl } from "@/components/apps/AgentReferralCode";
import { APP_KEYS, APP_ROLE, APPS, androidVersionForSdk, formatAppSize } from "@/lib/apps/apps";
import { getAppReleases } from "@/lib/apps/apps.api";
import { breadcrumbJsonLd, mobileApplicationJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/apps";

/**
 * APP_RELEASE_REVALIDATE_SECONDS, so a new APK shows up within five minutes.
 * A literal because Next reads segment config statically.
 */
export const revalidate = 300;

/** The shelf leans each app a little, the way four copies lie on a desk. */
const LEAN: Record<string, string> = { shop: "-0.8deg", vendor: "0.7deg", agency: "0.5deg", agent: "-0.6deg" };

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("apps.metaTitle"),
    description: t("apps.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("apps.metaTitle"),
      description: t("apps.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

export default async function AppsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });
  const tApps = await getTranslations({ locale, namespace: "apps" });
  const format = await getFormatter({ locale });
  const releases = await getAppReleases();

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.apps"), path: PATH },
  ];

  const installSteps = [1, 2, 3, 4].map((i) => ({
    title: t(`apps.install.s${i}Title`),
    body: t(`apps.install.s${i}Body`),
  }));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          ...APP_KEYS.flatMap((app) => {
            const release = releases[app];
            return release
              ? [
                  mobileApplicationJsonLd(locale, PATH, {
                    id: app,
                    name: APPS[app].name,
                    description: t(`apps.cards.${app}.body`),
                    downloadUrl: APPS[app].apkUrl,
                    version: release.versionName,
                    fileSize: formatAppSize(release.sizeBytes, "en"),
                    android: androidVersionForSdk(release.minSdk),
                  }),
                ]
              : [];
          }),
        ]}
      />

      {/* A shelf of the four apps: the cover carries their icons, each a link
          down to its copy, and the copies lie on the cloth in their party's
          tint. Downloads keep the stores-first order (AppDownloadLinks). */}
      <CarbonPage>
        <Cover
          title={t("apps.title")}
          lead={t("apps.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          after={
            <ul className="mk-appstrip cb-rise" style={{ ["--i" as string]: 2 }}>
              {APP_KEYS.map((app) => (
                <li key={app}>
                  <a href={`#${app}`}>
                    {/* Decorative: the name under it says which app. */}
                    <Image src={APPS[app].icon} alt="" width={60} height={60} />
                    {APPS[app].name}
                  </a>
                </li>
              ))}
            </ul>
          }
        />

        <Chapter id="pick" tone="cloth" title={t("apps.listTitle")} lead={t("apps.listLead")} className="mk-shelf-chapter">
          <div className="mk-shelf">
            {APP_KEYS.map((app) => {
              const release = releases[app];
              const android = release ? androidVersionForSdk(release.minSdk) : null;
              const facts = release
                ? [
                    { label: t("apps.facts.version"), value: release.versionName },
                    { label: t("apps.facts.size"), value: formatAppSize(release.sizeBytes, locale) },
                    ...(android
                      ? [{ label: t("apps.facts.requires"), value: tApps("requires", { version: android }) }]
                      : []),
                    ...(release.publishedAt
                      ? [
                          {
                            label: t("apps.facts.updated"),
                            value: format.dateTime(new Date(release.publishedAt), { dateStyle: "medium" }),
                          },
                        ]
                      : []),
                  ]
                : [];

              return (
                <article
                  key={app}
                  id={app}
                  className={`cb-sheet cb-sheet--${APP_ROLE[app]} role-${APP_ROLE[app]} mk-app`}
                  style={{ ["--rot" as string]: LEAN[app] }}
                >
                  <span className="cb-tab cb-print">
                    <i className="cb-swatch" aria-hidden="true" />
                    {t(`apps.cards.${app}.for`)}
                  </span>
                  <div className="mk-app__head">
                    {/* Decorative: the name beside it already says which app. */}
                    <Image src={APPS[app].icon} alt="" width={56} height={56} className="mk-app__icon" />
                    <h3 className="cb-display mk-app__name">{APPS[app].name}</h3>
                  </div>
                  <p className="mk-app__body">{t(`apps.cards.${app}.body`)}</p>

                  {facts.length > 0 ? (
                    <dl className="mk-app__facts">
                      {facts.map((fact) => (
                        <div key={fact.label}>
                          <dt className="cb-print">{fact.label}</dt>
                          <dd className="cb-num">{fact.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mk-app__none">{t("apps.facts.unavailable")}</p>
                  )}

                  <AppDownloadLinks app={app} release={release} variant="buttons" className="mt-6" />

                  {app === "agent" && (
                    <Suspense fallback={null}>
                      <AgentReferralCodeFromUrl />
                    </Suspense>
                  )}

                  {release?.sha256 && (
                    <details className="mk-app__sum">
                      <summary>{t("apps.facts.checksum")}</summary>
                      <code dir="ltr">{release.sha256}</code>
                    </details>
                  )}
                </article>
              );
            })}
          </div>
          <p className="mk-shelf__note">{tApps("storesNote")}</p>
        </Chapter>

        <Chapter id="install" title={t("apps.install.title")} lead={t("apps.install.lead")}>
          <Ledger steps={installSteps} hang />
        </Chapter>
      </CarbonPage>
    </>
  );
}
