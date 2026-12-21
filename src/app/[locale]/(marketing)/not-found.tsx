"use client";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import "@/components/marketing/carbon-marketing.css";

/**
 * The 404, rendered inside `MarketingLayout` so a reader who followed a dead
 * link (a typo, an old URL, a removed blog article) keeps the navbar and footer
 * to move on with. Without this, `notFound()` from /blog/[slug] would bubble
 * past the marketing chrome to the bare locale-level page.
 *
 * Set as a page of the Carbon Book that is not there: ruled paper with a red
 * "404" stamped across it, the same `errorPage` copy every other 404 uses, and
 * one way back. The rest of the app still renders `ErrorScreen`.
 */
export default function MarketingNotFound() {
  const t = useTranslations("errorPage");

  return (
    <div className="cb mk">
      <section className="cb-paper mk-chapter mk-lost" aria-labelledby="lost-title">
        <div className="cb-wrap" data-play="true">
          <span className="cb-stamp is-landing mk-lost__stamp" aria-hidden="true">
            404
          </span>
          <h1 id="lost-title" className="cb-display mk-lost__title cb-rise">
            {t("notFound.title")}
          </h1>
          <p className="mk-lost__body cb-rise" style={{ ["--i" as string]: 1 }}>
            {t("notFound.body")}
          </p>
          <div className="cta-row cb-rise" style={{ ["--i" as string]: 2 }}>
            <Link href="/" className="cb-btn cb-btn--ink">
              {t("home")}
              <ArrowRight className="cb-arrow h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
