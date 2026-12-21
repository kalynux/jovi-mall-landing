"use client";
/**
 * AuthShowcase — the pitch beside the sign-in sheet, written on the cloth.
 *
 * Rendered only from `lg` up, inside AuthSplitShell's `.cb-auth__pitch` (a
 * `.cb-cloth` element, so text and the shared colour variables are light).
 *
 * The copy tracks the role the visitor has picked, and it is the landing
 * pages' own copy: each role's headline, subtitle and three beats, pulled from
 * the namespace that already owns them. Nothing is duplicated into `auth`, so
 * the pitch a vendor reads here is the pitch they read on the way in — in
 * every locale. Before a role is chosen the generic `auth.showcase*` copy
 * stands in.
 *
 * Under it, the four carbon copies as strips, each in its party's tint. The
 * picked role's strip slides out and is marked "your copy", in pen: choosing a
 * role is choosing which copy of every order you keep.
 */
import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { UiRole } from "@/lib/auth/auth.types";
import { cn } from "@/lib/utils";
import { IS_NATIVE_BUILD } from "@/lib/platform";
import { useReducedMotionSafe } from "@/lib/reduced-motion";
import AuthAppDownloads from "@/components/auth/AuthAppDownloads";

interface AuthShowcaseProps {
  mode: "login" | "register";
  /** Selected role, or null before the visitor has picked one. */
  role?: UiRole | null;
  className?: string;
}

/** Customer first: the same order as the role picker and the home page. */
const STRIPS: UiRole[] = ["customer", "vendor", "agency", "agent"];

/** Ticks in an ink that reads on the cloth, per role. */
const PITCH_INK: Record<UiRole, string> = {
  customer: "var(--ink-customer)",
  vendor: "var(--ink-vendor)",
  agency: "var(--ink-agency)",
  agent: "var(--ink-agent)",
};

export default function AuthShowcase({ mode, role = null, className }: AuthShowcaseProps) {
  const t = useTranslations("auth");
  const tModal = useTranslations("modal");
  const tHome = useTranslations("home.receipt.copies");
  // One hook per role namespace — the landing sections own this copy.
  const tVendor = useTranslations("vendor");
  const tAgency = useTranslations("agency");
  const tAgent = useTranslations("agent");
  const tCustomer = useTranslations("customer");
  const reduce = useReducedMotionSafe();

  /** `lead` is set in white, `mark` (the headline's last beat) in canary. */
  const content = useMemo(() => {
    switch (role) {
      case "vendor":
        return {
          lead: tVendor("title1"),
          mark: tVendor("title2"),
          body: tVendor("subtitle"),
          points: [tVendor("steps.uploadTitle"), tVendor("steps.aiTitle"), tVendor("steps.revenueTitle")],
        };
      case "agency":
        return {
          lead: tAgency("title1"),
          mark: tAgency("title2"),
          body: tAgency("subtitle"),
          points: [tAgency("benefits.dispatch"), tAgency("benefits.tracking"), tAgency("benefits.payout")],
        };
      case "agent":
        return {
          lead: `${tAgent("title1")} ${tAgent("title2")}`,
          mark: tAgent("title3"),
          body: tAgent("subtitle"),
          points: [tAgent("steps.step01Title"), tAgent("steps.step02Title"), tAgent("steps.step03Title")],
        };
      case "customer":
        return {
          lead: tCustomer("title1"),
          mark: tCustomer("title2"),
          body: tCustomer("subtitle"),
          points: [
            tCustomer("benefits.chatTitle"),
            tCustomer("benefits.instantTitle"),
            tCustomer("benefits.deliveryTitle"),
          ],
        };
      default:
        return {
          lead: mode === "login" ? t("showcaseTitleLogin") : t("showcaseTitleRegister"),
          mark: "",
          body: t("showcaseBody"),
          points: [t("showcasePoint1"), t("showcasePoint2"), t("showcasePoint3")],
        };
    }
  }, [role, mode, t, tVendor, tAgency, tAgent, tCustomer]);

  // Swapping role re-keys the copy so it cross-fades rather than snapping.
  const swapKey = role ?? `default-${mode}`;
  const ink = role ? PITCH_INK[role] : "var(--canary)";

  return (
    <div className={cn("relative", className)} style={{ ["--pitch-ink" as string]: ink }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={swapKey}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="cb-display cb-auth__pitch-title">
            {content.lead}
            {content.mark && (
              <>
                {" "}
                <em className="cb-hl">{content.mark}</em>
              </>
            )}
          </h2>
          <p className="cb-auth__pitch-body">{content.body}</p>
          <ul className="cb-auth__points">
            {content.points.map((text) => (
              <li key={text}>
                <Check aria-hidden="true" strokeWidth={2.5} />
                {text}
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>

      {/* Decorative: the same four labels the role picker already reads out. */}
      <ol className="cb-auth__strips" data-picked={role ? "" : undefined} aria-hidden="true">
        {STRIPS.map((r) => (
          <li key={r} className="cb-auth__strip" data-role={r} data-on={role === r ? "true" : undefined}>
            <span className="cb-print">{tModal(`roles.${r}.label` as Parameters<typeof tModal>[0])}</span>
            {role === r && <span className="cb-pen">{tHome("customer")}</span>}
          </li>
        ))}
      </ol>

      {/* The picked role's app (or every app before a pick). */}
      {!IS_NATIVE_BUILD && <AuthAppDownloads role={role} tone="dark" className="cb-auth__apps" />}
    </div>
  );
}
