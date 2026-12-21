import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import EmbeddedForm from "@/components/marketing/EmbeddedForm";
import { CarbonPage, Chapter, Cover, Entries, More, Prose, SeeAlso } from "@/components/marketing/carbon";
import { breadcrumbJsonLd, contactPageJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { contactFormUrl } from "@/lib/marketing/forms";
import { BRAND, EXTERNAL_LINKS, SOCIAL_LINKS, buildWhatsAppUrl } from "@/lib/constants";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/contact";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("contact.metaTitle"),
    description: t("contact.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("contact.metaTitle"),
      description: t("contact.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * Contact, as the book would take it: the address label on the cover (the two
 * channels a reader can use this second), the fast answer first, then the
 * form itself on a white slip torn from the book.
 */
export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.contact"), path: PATH },
  ];

  // This used to be `Boolean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)`, because
  // `BRAND.whatsappNumber` was the `+2340000000000` placeholder and publishing a
  // number that reaches nobody, on the page whose entire job is being reachable,
  // is worse than publishing one fewer channel. The fallback is now the real bot
  // line, so the env var only overrides it and the gate had become a way to hide
  // a working channel from any deploy that relied on the default.
  const whatsappConfigured = Boolean(EXTERNAL_LINKS.whatsappNumber);
  const waUrl = buildWhatsAppUrl(t("contact.channels.whatsappMessage"));

  const emailLink = (
    <a href={`mailto:${BRAND.email}`} className="cb-link">
      {BRAND.email}
    </a>
  );
  const whatsappLink = (
    <a href={waUrl} target="_blank" rel="noopener noreferrer" className="cb-link">
      <bdi dir="ltr">{EXTERNAL_LINKS.whatsappNumber}</bdi>
    </a>
  );

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, trail),
          contactPageJsonLd(locale, PATH, t("contact.metaDescription")),
        ]}
      />

      <CarbonPage>
        <Cover
          title={t("contact.title")}
          lead={t("contact.lead")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          aside={
            <dl className="cb-sheet mk-label">
              <div className="mk-label__row">
                <dt className="cb-print">{t("contact.channels.emailTitle")}</dt>
                <dd>
                  <a href={`mailto:${BRAND.email}`} className="cb-pen">
                    {BRAND.email}
                  </a>
                </dd>
              </div>
              {whatsappConfigured && (
                <div className="mk-label__row">
                  <dt className="cb-print">{t("contact.channels.whatsappTitle")}</dt>
                  <dd>
                    <a href={waUrl} target="_blank" rel="noopener noreferrer" className="cb-pen">
                      <bdi dir="ltr">{EXTERNAL_LINKS.whatsappNumber}</bdi>
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          }
        />

        <Chapter id="before" title={t("contact.before.title")} lead={t("contact.before.lead")} layout="split">
          <Prose lead paragraphs={[t("contact.before.p1"), t("contact.before.p2")]} />
          <More href="/faq">{t("common.allQuestions")}</More>
        </Chapter>

        <Chapter id="message" title={t("contact.form.title")} lead={t("contact.form.lead")} layout="split">
          <EmbeddedForm
            src={contactFormUrl(locale)}
            title={t("contact.form.frameTitle")}
            note={t("contact.form.note")}
            fallbackLabel={t("common.openFormNewTab")}
          />
        </Chapter>

        <Chapter id="channels" title={t("contact.channels.title")} lead={t("contact.channels.lead")} layout="split">
          <Entries
            items={[
              {
                title: t("contact.channels.emailTitle"),
                body: t("contact.channels.emailBody", { email: BRAND.email }),
                extra: emailLink,
              },
              ...(whatsappConfigured
                ? [
                    {
                      title: t("contact.channels.whatsappTitle"),
                      body: t("contact.channels.whatsappBody"),
                      extra: whatsappLink,
                    },
                  ]
                : []),
              { title: t("contact.channels.roleTitle"), body: t("contact.channels.roleBody") },
            ]}
          />
          <p className="mk-socials">
            {SOCIAL_LINKS.map(({ network, url }) => (
              <a key={network} href={url} target="_blank" rel="noopener noreferrer" className="cb-link">
                {network}
              </a>
            ))}
          </p>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/faq", label: t("nav.faq"), body: t("faq.lead") },
            { href: "/about", label: t("nav.about"), body: t("about.lead") },
            { href: "/careers", label: t("nav.careers"), body: t("careers.relatedBody") },
          ]}
        />
      </CarbonPage>
    </>
  );
}
