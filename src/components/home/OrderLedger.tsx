"use client";
import { useTranslations } from "next-intl";
import { useInkReveal } from "./useInkReveal";

/**
 * How it works, as the page's own object would record it: one order, six
 * entries in a cash-book, grouped by the three phases the old diagram used.
 * Each entry carries its time, the party that did it (swatched in that party's
 * carbon tint) and the stamp it earned.
 *
 * The times are illustrative and the foot of the ledger says so. The steps,
 * phases and their wording are the existing `howItWorks` copy.
 */

type Party = "customer" | "platform" | "vendor" | "agency" | "agent";

const ROWS: { n: 1 | 2 | 3 | 4 | 5 | 6; time: string; party: Party }[] = [
  { n: 1, time: "13:02", party: "customer" },
  { n: 2, time: "13:02", party: "platform" },
  { n: 3, time: "13:05", party: "vendor" },
  { n: 4, time: "13:09", party: "agency" },
  { n: 5, time: "13:41", party: "agent" },
  { n: 6, time: "13:41", party: "platform" },
];

const PHASES = [
  { key: "conversation", rows: [0, 1] },
  { key: "dispatch", rows: [2, 3] },
  { key: "payout", rows: [4, 5] },
] as const;

/** The ink each party stamps with, from the same tokens as its copy's tint. */
const INK: Record<Party, string> = {
  customer: "var(--i-customer)",
  platform: "var(--i-platform)",
  vendor: "var(--i-vendor)",
  agency: "var(--i-agency)",
  agent: "var(--i-agent)",
};
const SWATCH: Record<Party, string> = {
  customer: "var(--t-customer)",
  platform: "var(--cloth)",
  vendor: "var(--t-vendor)",
  agency: "var(--t-agency)",
  agent: "var(--t-agent)",
};

export default function OrderLedger() {
  const t = useTranslations("howItWorks");
  const l = useTranslations("home.ledger");
  const reveal = useInkReveal<HTMLDivElement>();

  return (
    <section id="how-it-works" className="cb-paper cb-section" aria-labelledby="how-it-works-title">
      <div className="cb-wrap cb-ledger-layout">
        <header className="cb-ledger-layout__head">
          <h2 id="how-it-works-title" className="cb-display cb-h2">
            {t("title1")} <em className="cb-hl">{t("title2")}</em> {t("title3")}
          </h2>
          <p className="cb-lede">{t("subtitle")}</p>
        </header>

        <div className="cb-ledger" {...reveal}>
          <div className="cb-ledger__cols cb-print" aria-hidden="true">
            <span>{l("colTime")}</span>
            <span>{l("colEntry")}</span>
            <span>{l("colParty")}</span>
            <span>{l("colStatus")}</span>
          </div>

          {PHASES.map((phase) => (
            <section key={phase.key} className="cb-ledger__phase" aria-labelledby={`phase-${phase.key}`}>
              <h3 id={`phase-${phase.key}`} className="cb-print cb-ledger__phasehead">
                {t(`phases.${phase.key}`)}
              </h3>
              <ol>
                {phase.rows.map((ri) => {
                  const r = ROWS[ri];
                  return (
                    <li key={r.n} className="cb-ledger__row cb-w" style={{ ["--i" as string]: ri }}>
                      <span className="cb-pen cb-ledger__time cb-num-pen">
                        <time>{r.time}</time>
                      </span>
                      <div className="cb-ledger__entry">
                        <strong>{t(`flow.step${r.n}Title`)}</strong>
                        <span>{t(`flow.step${r.n}Desc`)}</span>
                      </div>
                      <div className="cb-ledger__meta">
                        <span className="cb-ledger__party">
                          <i className="cb-swatch" style={{ ["--sw" as string]: SWATCH[r.party] }} aria-hidden="true" />
                          {l(`parties.${r.party}`)}
                        </span>
                        <span className="cb-ledger__status">
                          <span className="cb-stamp" style={{ ["--stamp-ink" as string]: INK[r.party], ["--stamp-rot" as string]: ri % 2 ? "2deg" : "-3deg" }}>
                            {l(`status.s${r.n}`)}
                          </span>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}

          <p className="cb-print cb-ledger__foot">{l("example")}</p>
        </div>
      </div>
    </section>
  );
}
