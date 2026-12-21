import RoleCtaButton from "@/components/ui/RoleCtaButton";
import { cn } from "@/lib/utils";
import { bytesToGb } from "@/lib/marketing/format";
import { limitsFor, vendorKindOf, type LimitSpec, type PublicPlan } from "@/lib/marketing/plans.api";

/**
 * One role's tier cards, rendered straight from the public catalog.
 *
 * Two rules carry the weight here.
 *
 * Which limits appear, and what `null` means in them, both come from
 * `limitsFor` (`PLAN_LIMITS`, or `PROVIDER_LIMITS` for a service-provider
 * plan) — see its comment. The projection is flat, so a role that does
 * not use a field still carries it as `null`, and reading that as "unlimited"
 * would print "unlimited commission" on every agency card.
 *
 * A tier with `is_active: false` is not rendered at all — `PlanGrid` drops it.
 * Its price and limits are a draft that can still change before launch, and a
 * greyed card would hand buyers that draft as an estimate. Filtering here, not
 * in the page, keeps any future caller from showing one by accident.
 */

export type PlanCopy = {
  /** Localized label per limit key, e.g. `products` → "active products". */
  limitLabels: Record<string, string>;
  free: string;
  /**
   * A function rather than a string: `term_days` is per-plan, and languages
   * whose plural rules depend on the count (Arabic has six categories) need the
   * real ICU message, not a token swapped into a fixed sentence.
   */
  perTerm: (days: number) => string;
  cta: string;
  unlimited: string;
  /**
   * Whole-line phrases for limits whose noun must agree with the count, keyed
   * like `limitLabels`. "1 annonces" is what "number + label" produced for the
   * one-listing free provider tier; the products and credits lines never
   * show 1, so only the listings line needs this today.
   */
  countPhrases?: Record<string, (formatted: string, count: number) => string>;
};

/**
 * One limit line.
 *
 * Exported for the pricing page's structured data, which must describe a plan
 * exactly as its card does.
 */
export function formatLimit(
  plan: PublicPlan,
  spec: LimitSpec,
  copy: PlanCopy,
  formatNumber: (value: number) => string
): string {
  const raw = plan[spec.field];
  const label = copy.limitLabels[spec.key] ?? spec.key;
  const value = typeof raw === "number" ? raw : null;

  // Safe here, and only here: this field is on its own role's list, so an absent
  // value can only mean unbounded.
  if (value === null) return `${copy.unlimited} ${label}`;

  const phrase = copy.countPhrases?.[spec.key];
  if (phrase && spec.format === "count") return phrase(formatNumber(value), value);

  switch (spec.format) {
    case "bytes":
      return `${formatNumber(bytesToGb(value))} GB ${label}`;
    case "percent":
      return `${value}% ${label}`;
    default:
      return `${formatNumber(value)} ${label}`;
  }
}

export function PlanCard({
  plan,
  copy,
  formatNumber,
  formatPrice,
  highlight = false,
}: {
  plan: PublicPlan;
  copy: PlanCopy;
  formatNumber: (value: number) => string;
  formatPrice: (value: number, currency: string) => string;
  highlight?: boolean;
}) {
  const isFree = plan.price === 0;
  const limits = limitsFor(plan).map((spec) => ({
    spec,
    text: formatLimit(plan, spec, copy, formatNumber),
  }));

  // A rate card from the tariff book (carbon-marketing.css): a white sheet laid
  // on its party's tinted page. The tier worth starting on is ruled in a double
  // frame of the party's ink and lifted off the page; nothing else about it
  // shouts, because the catalogue gives it no label of its own to shout.
  return (
    <article className={cn("cb-sheet mk-rate", highlight && "mk-rate--pick")}>
      <h3 className="cb-print mk-rate__name">{plan.name}</h3>

      <p className="mk-rate__price">
        <span className="cb-display mk-rate__amount">
          {isFree ? copy.free : formatPrice(plan.price, plan.currency)}
        </span>
        {!isFree && plan.term_days !== null && (
          <span className="mk-rate__term">{copy.perTerm(plan.term_days)}</span>
        )}
      </p>

      <ul className="mk-rate__lines">
        {limits.map(({ spec, text }) => (
          <li key={spec.key}>{text}</li>
        ))}
      </ul>

      {/* `plan.role` is already the role this card sells, so the button can
          resolve itself: a signed-in vendor reading the vendor plans gets
          their dashboard rather than a second registration. */}
      <RoleCtaButton
        role={plan.role}
        fallbackLabel={copy.cta}
        variant="ink"
        size="md"
        showArrow
        className={cn("mk-rate__cta", !highlight && "mk-btn-quiet")}
        dataAttrs={{ "data-plan-role": plan.role, "data-plan-code": plan.code }}
        // A provider plan's button must open sign-up on "advertise a service";
        // the kind is fixed at registration and cannot be changed afterwards.
        hrefQuery={vendorKindOf(plan) === "provider" ? "vendorKind=provider" : undefined}
      />
    </article>
  );
}

export function PlanGrid({
  plans,
  copy,
  formatNumber,
  formatPrice,
  highlightCode,
}: {
  plans: PublicPlan[];
  copy: PlanCopy;
  formatNumber: (value: number) => string;
  formatPrice: (value: number, currency: string) => string;
  highlightCode?: string;
}) {
  const onSale = plans.filter((plan) => plan.is_active);
  if (onSale.length === 0) return null;

  return (
    <div className={cn("mk-rates", `mk-rates--${Math.min(onSale.length, 3)}`)}>
      {onSale.map((plan) => (
        <PlanCard
          key={plan.code}
          plan={plan}
          copy={copy}
          formatNumber={formatNumber}
          formatPrice={formatPrice}
          highlight={plan.code === highlightCode}
        />
      ))}
    </div>
  );
}
