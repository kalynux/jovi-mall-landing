import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/marketing/Breadcrumbs";
import EmbeddedForm from "@/components/marketing/EmbeddedForm";
import {
  BackCover,
  CarbonPage,
  Chapter,
  Cover,
  More,
  Prose,
  SeeAlso,
  Ticks,
  type Party,
} from "@/components/marketing/carbon";
import { breadcrumbJsonLd, jobPostingJsonLd } from "@/lib/seo/jsonld";
import { localeAlternates } from "@/lib/seo/alternates";
import { isLocale, localePath } from "@/i18n/routing";
import { careersFormIsShared, careersFormUrl } from "@/lib/marketing/forms";
import { EMPLOYMENT_TYPE, HIRING_OPEN, OPENINGS } from "@/lib/marketing/careers";
import { cn } from "@/lib/utils";
import { SHARE_IMAGES } from "@/lib/seo/share";

const PATH = "/careers";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "pages" });

  return {
    title: t("careers.metaTitle"),
    description: t("careers.metaDescription"),
    alternates: localeAlternates(locale, PATH),
    openGraph: {
      title: t("careers.metaTitle"),
      description: t("careers.metaDescription"),
      url: localePath(locale, PATH),
      images: SHARE_IMAGES,
    },
  };
}

/**
 * Each support role looks after one party of the order, so each vacancy slip
 * is printed on that party's carbon. Unknown ids fall back to the original.
 */
const PARTY_OF: Record<string, Party> = {
  customerSupport: "customer",
  vendorSupport: "vendor",
  agencySupport: "agency",
  agentSupport: "agent",
};

/**
 * Careers, as notices pinned in the book: the roles are slips with their state
 * stamped on (while hiring is closed the stamp says so, rather than the slips
 * pretending to be live vacancies), and the list to get on is a slip of its own.
 */
export default async function CareersPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "pages" });

  const trail = [
    { name: t("common.home"), path: "/" },
    { name: t("nav.careers"), path: PATH },
  ];

  const practices = [1, 2, 3, 4, 5].map((i) => t(`careers.how.i${i}`));
  const badge = HIRING_OPEN ? t("careers.roles.openBadge") : t("careers.roles.closedBadge");

  // Structured data for the roles is emitted only when they are genuinely open.
  // See the comment on HIRING_OPEN — a JobPosting for a role nobody can be hired
  // into is fabricated markup, not an SEO shortcut.
  const jobNodes = HIRING_OPEN
    ? OPENINGS.map((opening) =>
        jobPostingJsonLd(locale, PATH, {
          id: opening.id,
          title: t(`careers.roles.${opening.id}.title`),
          description: t(`careers.roles.${opening.id}.body`),
          employmentType: EMPLOYMENT_TYPE[opening.commitment],
          datePosted: opening.datePosted,
        })
      )
    : [];

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(locale, trail), ...jobNodes]} />

      <CarbonPage>
        <Cover
          title={t("careers.title")}
          lead={HIRING_OPEN ? t("careers.leadOpen") : t("careers.leadClosed")}
          crumbs={<Breadcrumbs trail={trail} label={t("common.breadcrumbLabel")} tone="cloth" />}
          aside={
            <div className="cb-sheet mk-notice">
              <span className={cn("cb-stamp is-landing", HIRING_OPEN && "mk-notice__open")}>{badge}</span>
              <p className="cb-print mk-notice__head">{t("careers.roles.title")}</p>
              <ul>
                {OPENINGS.map((opening) => (
                  <li key={opening.id} className="cb-pen">
                    <a href={`#${opening.id}`}>{t(`careers.roles.${opening.id}.title`)}</a>
                  </li>
                ))}
              </ul>
              <p className="cb-print mk-notice__foot">{t("careers.roles.location")}</p>
            </div>
          }
        />

        <Chapter id="the-work" title={t("careers.why.title")} layout="split">
          <Prose lead paragraphs={[t("careers.why.p1"), t("careers.why.p2"), t("careers.why.p3")]} />
        </Chapter>

        <Chapter id="how-we-work" title={t("careers.how.title")} lead={t("careers.how.lead")} layout="split">
          <Ticks items={practices} />
          <p className="mk-fine">{t("careers.how.note")}</p>
        </Chapter>

        <Chapter
          id="roles"
          title={t("careers.roles.title")}
          lead={HIRING_OPEN ? t("careers.roles.leadOpen") : t("careers.roles.leadClosed")}
        >
          <ul className="mk-vacancies">
            {OPENINGS.map((opening) => (
              <li
                key={opening.id}
                id={opening.id}
                className={cn(
                  "cb-sheet mk-vacancy",
                  `cb-sheet--${PARTY_OF[opening.id] ?? "customer"}`,
                  HIRING_OPEN && "mk-vacancy--open"
                )}
              >
                <div className="mk-vacancy__head">
                  <span className="cb-print mk-vacancy__meta">
                    {t(`careers.teams.${opening.team}`)} · {t(`careers.commitments.${opening.commitment}`)}
                  </span>
                  <span className="cb-stamp">{badge}</span>
                </div>
                <h3 className="cb-display">{t(`careers.roles.${opening.id}.title`)}</h3>
                <p>{t(`careers.roles.${opening.id}.body`)}</p>
                <span className="cb-pen">{t("careers.roles.location")}</span>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter
          id="apply"
          title={HIRING_OPEN ? t("careers.form.titleOpen") : t("careers.form.titleClosed")}
          lead={HIRING_OPEN ? t("careers.form.leadOpen") : t("careers.form.leadClosed")}
          layout="split"
        >
          {/* `careers.form.note` tells the reader this form is shared with the
              contact form and asks them to name the role. That stops being true
              once this locale has a careers form of its own. What is left is the
              cookie disclosure, which is `contact.form.note` word for word in all
              five catalogues, so that key is reused rather than a sixth one added. */}
          <EmbeddedForm
            src={careersFormUrl(locale)}
            title={t("careers.form.frameTitle")}
            note={careersFormIsShared(locale) ? t("careers.form.note") : t("contact.form.note")}
            fallbackLabel={t("common.openFormNewTab")}
          />
        </Chapter>

        <Chapter id="elsewhere" title={t("careers.elsewhere.title")} layout="split">
          <Prose lead paragraphs={[t("careers.elsewhere.p1"), t("careers.elsewhere.p2")]} />
          <More href="/agencies">{t("careers.elsewhere.link")}</More>
        </Chapter>

        <SeeAlso
          title={t("common.keepReading")}
          links={[
            { href: "/about", label: t("nav.about"), body: t("about.lead") },
            { href: "/agencies", label: t("nav.agencies"), body: t("agencies.lead") },
            { href: "/contact", label: t("nav.contact"), body: t("contact.relatedBody") },
          ]}
        />

        <BackCover
          title={t("careers.cta.title")}
          body={t("careers.cta.body")}
          finePrint={t("careers.cta.finePrint")}
          primary={{ href: "/contact", label: t("careers.cta.primary") }}
          secondary={{ href: "/about", label: t("careers.cta.secondary") }}
        />
      </CarbonPage>
    </>
  );
}
