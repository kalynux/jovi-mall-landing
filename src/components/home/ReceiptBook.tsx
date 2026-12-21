"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useReducedMotionSafe } from "@/lib/reduced-motion";
import { formatNumber, formatPrice } from "@/lib/marketing/format";
import { isLocale, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * The hero's subject: a receipt book on the cover.
 *
 * A WhatsApp conversation runs at the top of the top sheet and, as it goes,
 * the order writes itself underneath in ballpoint: the item once the assistant
 * finds it, the delivery once it is agreed, the payment once it is chosen, then
 * CONFIRMED lands as a stamp and the three carbon copies beneath (vendor,
 * agency, agent) tick in turn. Then the sheet tears off and the next order
 * starts on a fresh one.
 *
 * Every figure is the example the chat itself quotes (12,500 + 1,000 FCFA) and
 * the sheet says "Example order". Nothing here is a claim.
 *
 * The first render, server and client alike, is the FINISHED receipt: that is
 * what a visitor without JavaScript, with reduced motion, or on a slow phone
 * sees, and it is a complete picture on its own. The loop only starts once the
 * book is on screen, opens by tearing that sheet off, and pauses off screen.
 */

const ITEM = 12500;
const DELIVERY = 1000;
const FIRST_NO = 417;

type From = "customer" | "ai";
type Msg = { id: number; from: From; text: string };

/** Which order line appears after which message (1-based count in a round). */
const STAGE_AT: Record<number, number> = { 2: 1, 6: 2, 9: 3, 10: 4 };
/** Stages: 1 item · 2 delivery · 3 payment + total · 4 stamp · 5–7 copies tick. */
const FULL = 7;

const COPIES = ["vendor", "agency", "agent"] as const;

/** The last few bubbles stay mounted; older ones have scrolled out of the frame. */
const WINDOW = 5;

export default function ReceiptBook() {
  const t = useTranslations("home.receipt");
  const h = useTranslations("hero");
  const rawLocale = useLocale();
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const reduce = useReducedMotionSafe();

  const script = useMemo(
    () =>
      [
        ["customer", h("chatCustomer1")],
        ["ai", h("chatAI1")],
        ["customer", h("chatCustomer2")],
        ["ai", h("chatAI2")],
        ["customer", h("chatCustomer3")],
        ["ai", h("chatAI3")],
        ["customer", h("chatCustomer4")],
        ["ai", h("chatAI4")],
        ["customer", h("chatCustomer5")],
        ["ai", h("chatAI5")],
      ] as [From, string][],
    [h]
  );

  const finished = useMemo<Msg[]>(
    () => script.slice(-WINDOW).map(([from, text], i) => ({ id: -WINDOW + i, from, text })),
    [script]
  );

  const [thread, setThread] = useState<Msg[]>(finished);
  const [stage, setStage] = useState(FULL);
  const [typing, setTyping] = useState(false);
  const [tearing, setTearing] = useState(false);
  const [no, setNo] = useState(FIRST_NO);
  /** Which stage changes should animate. False for the static first render. */
  const [live, setLive] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { amount: 0.35 });

  // Where the loop is, kept across pauses so scrolling away and back resumes
  // rather than restarting.
  const pos = useRef({ seq: 0, started: false, nextId: 0 });

  useEffect(() => {
    if (reduce || !inView) return;
    // Every pending timeout is tracked (and forgotten once it fires), so a
    // pause clears all of them and the set never grows with the loop.
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const after = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const p = pos.current;

    // Split in two so a pause that lands mid-tear can finish the tear on
    // resume instead of tearing the already-torn sheet again.
    const freshSheet = () => {
      setThread([]);
      setStage(0);
      setNo((n) => n + 1);
      setTearing(false);
      p.seq = 0;
      after(step, 650);
    };
    const tearOff = () => {
      setLive(true);
      setTearing(true);
      after(freshSheet, 420);
    };

    const step = () => {
      if (p.seq >= script.length) {
        // The carbon comes through: the copies tick one after another, then
        // the sheet rests on the stamp before it tears off.
        after(() => {
          setStage(5);
          after(() => {
            setStage(6);
            after(() => {
              setStage(7);
              after(tearOff, 3800);
            }, 260);
          }, 260);
        }, 420);
        return;
      }
      const [from, text] = script[p.seq];
      const commit = () => {
        p.seq += 1;
        const id = p.nextId++;
        setThread((cur) => [...cur, { id, from, text }].slice(-WINDOW));
        const s = STAGE_AT[p.seq];
        if (s) after(() => setStage(s), 260);
        after(step, p.seq >= script.length ? 900 : from === "ai" ? 650 : 760);
      };
      if (from === "ai") {
        setTyping(true);
        after(() => {
          setTyping(false);
          commit();
        }, 720);
      } else {
        commit();
      }
    };

    if (!p.started) {
      p.started = true;
      // Let the headline be read before the finished sheet tears off.
      after(tearOff, 1800);
    } else if (tearing) {
      freshSheet();
    } else if (stage >= FULL) {
      after(tearOff, 1200);
    } else {
      after(step, 500);
    }
    return () => timers.forEach(clearTimeout);
    // `stage` and `tearing` are read once to decide where to resume; the
    // loop drives itself from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, inView, script]);

  const amount = (n: number) => formatNumber(locale, n);
  const writeCls = (on: boolean) => cn(on && live && "cb-write");

  return (
    <figure ref={rootRef} className="cb-book" aria-label={t("aria")}>
      {COPIES.map((c, i) => (
        <div
          key={c}
          aria-hidden="true"
          className={`cb-book__copy cb-sheet--${c}`}
          style={{ ["--n" as string]: i + 1 }}
        >
          <span className="cb-book__tab cb-print">
            {t(`copies.${c}`)}
            <Check className="cb-book__tick" strokeWidth={3} data-on={stage >= 5 + i} aria-hidden="true" />
          </span>
        </div>
      ))}

      <div className="cb-sheet cb-sheet--customer cb-book__top">
        <div className="cb-book__body" data-tearing={tearing} aria-hidden="true">
          <div className="cb-book__head">
            <span className="cb-display cb-book__title">{t("title")}</span>
            <span className="cb-num cb-book__no">
              {t("number")} {String(no).padStart(6, "0")}
            </span>
          </div>
          <p className="cb-print cb-book__example">{t("example")}</p>

          <div className="cb-book__chat">
            <AnimatePresence initial={false}>
              {thread.map((m) => (
                <motion.div
                  key={m.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className={`cb-bubble cb-bubble--${m.from}`}
                >
                  {m.text}
                </motion.div>
              ))}
              {typing && (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.2 }}
                  className="cb-bubble cb-bubble--ai cb-typing"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-typing-1" />
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-typing-2" />
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-typing-3" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="cb-book__lines">
            <div className="cb-book__line" data-on={stage >= 1}>
              <span className={cn("cb-pen", writeCls(stage >= 1))}>{t("item")}</span>
              <span className={cn("cb-pen", writeCls(stage >= 1))}>{amount(ITEM)}</span>
            </div>
            <div className="cb-book__line" data-on={stage >= 2}>
              <span className={cn("cb-pen", writeCls(stage >= 2))}>{t("delivery")}</span>
              <span className={cn("cb-pen", writeCls(stage >= 2))}>{amount(DELIVERY)}</span>
            </div>
            <div className="cb-book__line" data-on={stage >= 3}>
              <span className={cn("cb-pen", writeCls(stage >= 3))}>{t("payment")}</span>
              <Check className={cn("h-5 w-5 text-[var(--ballpoint)]", writeCls(stage >= 3))} strokeWidth={2.5} aria-hidden="true" />
            </div>
          </div>

          <div className="cb-book__total">
            <span className="cb-print">{t("total")}</span>
            <span className={cn("cb-num", stage < 3 && "invisible")}>{formatPrice(locale, ITEM + DELIVERY, "XAF")}</span>
          </div>
        </div>

        <div className="cb-book__stampwrap" aria-hidden="true">
          <span
            className={cn("cb-stamp", stage >= 4 && live && "is-landing")}
            data-on={stage >= 4 && !tearing}
          >
            {t("stamp")}
          </span>
        </div>
      </div>
    </figure>
  );
}
