"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowRight, Headset, ShieldCheck, Smartphone, Unlock } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { TRUST_STATS } from "@/lib/constants";
import { useReducedMotionSafe } from "@/lib/reduced-motion";
import { useInkReveal } from "./useInkReveal";

/**
 * "Built for how you actually shop", then the promises.
 *
 * The four conditions are the existing `africaFirst` features plus `trust`'s
 * regional-scale line. Beside them, one small honest demonstration: a slip
 * whose signal falls from 4G to EDGE while the order on it still goes through,
 * slower each rung. The promises are stamped, and the year-one goals are one
 * ruled line in pen, under the catalogue's own heading that calls them goals.
 */

const SIGNAL = [
  { label: "4G", bars: 4, ms: 900 },
  { label: "3G", bars: 3, ms: 1300 },
  { label: "E", bars: 2, ms: 1800 },
  { label: "E", bars: 1, ms: 2300 },
] as const;

function SignalSlip() {
  const t = useTranslations("home.builtFor");
  const a = useTranslations("africaFirst.phone");
  const reduce = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  // Rest state (and the reduced-motion state): the worst rung, order sent.
  const [rung, setRung] = useState(SIGNAL.length - 1);
  const [sent, setSent] = useState(true);
  const [no, setNo] = useState(418);

  useEffect(() => {
    if (reduce || !inView) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const after = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    let i = 0;
    const round = () => {
      setSent(false);
      setRung(i);
      // Each rung takes longer to deliver, but it always delivers.
      after(() => {
        setSent(true);
        after(() => {
          i = (i + 1) % SIGNAL.length;
          if (i === 0) setNo((n) => n + 1);
          round();
        }, 1600);
      }, SIGNAL[i].ms);
    };
    after(round, 400);
    return () => timers.forEach(clearTimeout);
  }, [reduce, inView]);

  const s = SIGNAL[rung];

  return (
    <div ref={ref} className="cb-sheet cb-signal" aria-hidden="true">
      <div className="cb-signal__top cb-print">
        <span>{t("signal")}</span>
        <span className="inline-flex items-center">
          <span className="cb-signal__bars">
            {[4, 7, 10, 13].map((hgt, i) => (
              <i key={hgt} style={{ height: hgt, opacity: i < s.bars ? 1 : 0.2 }} />
            ))}
          </span>
          <span className="cb-num" style={{ minWidth: "1.4em" }}>{s.label}</span>
        </span>
      </div>
      <div className="cb-signal__line">
        <span className="cb-pen">WiBuds Pro · {String(no).padStart(6, "0")}</span>
        <span className="cb-print" style={{ color: "var(--role-ink)" }}>{sent ? t("sent") : t("sending")}</span>
      </div>
      <p className="cb-print cb-signal__note">{a("lowSignalNote")}</p>
    </div>
  );
}

const CONDITIONS = [
  ["africaFirst", "features.mobileTitle", "features.mobileDesc"],
  ["africaFirst", "features.whatsappTitle", "features.whatsappDesc"],
  ["africaFirst", "features.dataTitle", "features.dataDesc"],
  ["trust", "features.scaleTitle", "features.scaleDesc"],
] as const;

const GUARANTEES = [
  { icon: Smartphone, key: "guarantees.payments" },
  { icon: ShieldCheck, key: "guarantees.secure" },
  { icon: Unlock, key: "guarantees.noLockIn" },
  { icon: Headset, key: "guarantees.support" },
] as const;

const GOAL_KEYS = ["stats.vendors", "stats.agencies", "stats.orders", "stats.cities"] as const;

export default function BuiltForYou() {
  const af = useTranslations("africaFirst");
  const tr = useTranslations("trust");
  const conditions = useInkReveal<HTMLDListElement>();
  const promises = useInkReveal<HTMLDivElement>();

  return (
    <section id="why-wi-mall" className="cb-paper cb-section" aria-labelledby="africa-title">
      <div className="cb-wrap cb-built">
        <div>
          <h2 id="africa-title" className="cb-display cb-h2">
            {af("title1")} <em className="cb-hl">{af("title2")}</em> {af("title3")}
          </h2>
          <p className="cb-lede">{af("subtitle")}</p>
          <SignalSlip />
        </div>

        <div>
          <dl className="cb-conditions" {...conditions}>
            {CONDITIONS.map(([ns, title, desc], i) => (
              <div key={title + ns} className="cb-w" style={{ ["--i" as string]: i }}>
                <dt className="cb-display">{ns === "trust" ? tr(title) : af(title)}</dt>
                <dd>{ns === "trust" ? tr(desc) : af(desc)}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8">
            <Link href="/about" className="cb-btn cb-btn--ink">
              {af("ctaPrimary")}
              <ArrowRight className="cb-arrow h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="cb-wrap cb-promises" {...promises}>
        <h2 id="trust-title" className="cb-display cb-h3">
          {tr("promiseHeading")}
        </h2>
        <ul className="cb-stamps">
          {GUARANTEES.map(({ icon: Icon, key }, i) => (
            <li key={key} className="cb-w" style={{ ["--i" as string]: i }}>
              <span className="cb-stamp">
                <Icon className="h-5 w-5 flex-none" aria-hidden="true" />
                {tr(key)}
              </span>
            </li>
          ))}
        </ul>

        <div className="cb-goals">
          <p className="cb-print">{tr("statsHeading")}</p>
          <ul>
            {TRUST_STATS.map((stat, i) => (
              <li key={stat.value}>
                {/* `bdi dir=ltr` keeps "10K+" from reading "+10K" in Arabic. */}
                <bdi dir="ltr" className="cb-pen">{stat.value}</bdi>
                <span>{tr(GOAL_KEYS[i])}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
