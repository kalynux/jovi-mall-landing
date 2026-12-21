"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Megaphone, Store } from "lucide-react";
import type { VendorKind } from "@/lib/marketing/plans.api";
import { cn } from "@/lib/utils";

/**
 * "Sell products" | "Advertise a service", the first thing in the vendor
 * plans on /pricing.
 *
 * The API returns seller and provider plans in one vendor list
 * (api-doc/FRONTEND-CHANGELOG-service-listings.md, O-19). They are different
 * businesses on different terms: a seller takes orders and pays commission, a
 * provider takes no orders and pays credits per unlocked contact. So they never
 * share a grid. The page renders this only when provider plans are on sale, so
 * until they are, sellers see exactly the page they saw before.
 *
 * ── Why it is two big cards, not a pill switch ───────────────────────────────
 *
 * The first version was a grey segmented control under a paragraph about
 * commission. The section's own band is that same grey, so it all but vanished:
 * the owner looked at the page and did not see that a choice existed. A vendor
 * who only sells a service must notice, before reading any price, that there is
 * a way for them. So: a visible question, then two white cards that each say
 * what the choice means, the selected one carrying the vendor colour and a
 * check, and a "New" tag on the service option while it is new.
 *
 * **Both panels are in the HTML**, the inactive one `hidden`. The prices are
 * server-rendered for search engines, and a tab that fetched its content would
 * hide one kind's prices from them.
 *
 * Drawn as the Carbon Book's form boxes (carbon-marketing.css): two sheets, the
 * chosen one ruled in the vendor ink with a pen tick in its box.
 *
 * `#service-businesses` in the URL opens on the provider tab, so a link from
 * anywhere else lands on the right prices.
 */
export const PROVIDER_PLANS_HASH = "service-businesses";

const KINDS: { kind: VendorKind; Icon: typeof Store }[] = [
  { kind: "seller", Icon: Store },
  { kind: "provider", Icon: Megaphone },
];

export default function VendorKindTabs({
  question,
  labels,
  hints,
  newLabel,
  panels,
}: {
  /** "What do you want to do on Wi-Mall?" — visible, and the tablist's name. */
  question: string;
  labels: Record<VendorKind, string>;
  /** One line under each label saying what the choice means. */
  hints: Record<VendorKind, string>;
  /** The "New" tag on the provider card. */
  newLabel: string;
  panels: Record<VendorKind, ReactNode>;
}) {
  const [kind, setKind] = useState<VendorKind>("seller");
  const baseId = useId();
  const refs = useRef<Partial<Record<VendorKind, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === `#${PROVIDER_PLANS_HASH}`) setKind("provider");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const select = (next: VendorKind, focus = false) => {
    setKind(next);
    if (focus) refs.current[next]?.focus();
  };

  return (
    <div className="mk-kinds">
      <p id={`${baseId}-question`} className="cb-display mk-kinds__q">
        {question}
      </p>

      <div
        role="tablist"
        aria-labelledby={`${baseId}-question`}
        className="mk-kinds__list"
        onKeyDown={(e) => {
          // Two tabs, so every arrow means "the other one", in either direction.
          if (["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            select(kind === "seller" ? "provider" : "seller", true);
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            select(e.key === "Home" ? "seller" : "provider", true);
          }
        }}
      >
        {KINDS.map(({ kind: option, Icon }) => {
          const selected = option === kind;
          return (
            <button
              key={option}
              ref={(node) => {
                refs.current[option] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${option}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${option}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(option)}
              className={cn("mk-kind", selected && "is-on")}
            >
              <Icon className="mk-kind__icon" aria-hidden="true" />

              <span className="mk-kind__text">
                <span className="mk-kind__label">
                  {labels[option]}
                  {option === "provider" && <span className="cb-stamp mk-kind__new">{newLabel}</span>}
                </span>
                <span className="mk-kind__hint">{hints[option]}</span>
              </span>

              {/* The box on a form: ticked in pen when chosen, empty otherwise,
                  so "these are two options" reads before either is tapped. */}
              <span aria-hidden="true" className="mk-kind__box">
                {selected && (
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3.5 13.2c1.9 1 3.6 2.9 4.9 5.6C11.2 12.4 15.4 7.1 20.8 3.6"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {KINDS.map(({ kind: option }) => (
        <div
          key={option}
          role="tabpanel"
          id={`${baseId}-panel-${option}`}
          aria-labelledby={`${baseId}-tab-${option}`}
          hidden={option !== kind}
        >
          {panels[option]}
        </div>
      ))}
    </div>
  );
}
