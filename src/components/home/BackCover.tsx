"use client";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import WiMallMark from "@/components/brand/WiMallMark.generated";
import type { PlanFacts } from "@/lib/marketing/plan-facts";
import { useInkReveal } from "./useInkReveal";

/**
 * The back cover: the page closes the way it opened, on the cloth, with the
 * one action and the live-catalogue fine print. The founding-business line is
 * a foil stamp beside the button rather than a label above the heading, and
 * the brand mark is pressed blind into the cloth.
 */
export default function BackCover({
  onGetStarted,
  planFacts,
}: {
  onGetStarted: () => void;
  planFacts: PlanFacts;
}) {
  const t = useTranslations("finalCta");
  const reveal = useInkReveal<HTMLDivElement>();
  // The catalogue's badge carries a decorative "✦ " for its old pill, and the
  // brand's hyphen must never be a line break inside a narrow stamp.
  const badge = t("badge").replace(/^\s*✦\s*/, "").replace(/Wi-Mall/g, "Wi\u2011Mall");

  return (
    <section id="cta" className="cb-cloth cb-cloth--deep cb-section cb-cover" aria-labelledby="final-cta-title">
      <WiMallMark className="cb-cover__emblem" />
      <div className="cb-wrap relative" {...reveal}>
        <h2 id="final-cta-title" className="cb-display cb-cover__title cb-rise">
          {t("title1")} <em className="cb-hl">{t("title2")}</em>
        </h2>
        <p className="cb-cover__sub cb-rise" style={{ ["--i" as string]: 1 }}>
          {t("subtitle")}
        </p>
        <div className="cb-cover__actions">
          <button type="button" onClick={onGetStarted} className="cb-btn cb-btn--paper cb-rise" style={{ ["--i" as string]: 2 }}>
            {t("ctaPrimary")}
            <ArrowRight className="cb-arrow h-5 w-5" aria-hidden="true" />
          </button>
          <span className="cb-cover__badge cb-w" style={{ ["--i" as string]: 3 }}>
            <span className="cb-stamp">{badge}</span>
          </span>
        </div>
        <p className="cb-cover__fine">{t("finePrint", planFacts)}</p>
      </div>
    </section>
  );
}
