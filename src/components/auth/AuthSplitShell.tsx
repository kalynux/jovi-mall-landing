"use client";
/**
 * AuthSplitShell — the frame behind /login and /register, in the Carbon Book.
 *
 * The screen is the book's cloth cover (see carbon-auth.css). Across the top, a
 * bar with the wordmark and the two ways back into the site, Home and Market,
 * then language and theme. Below it the form is one paper sheet with two
 * printed tabs on its top edge, sign in and create account, which replace the
 * old medallion on the seam. Once a role is picked the sheet becomes that
 * party's copy: its tint and its ink.
 *
 * The bar is AuthBar, shared with the other auth screens.
 *
 * From `lg` up the pitch (AuthShowcase) sits straight on the cloth beside the
 * sheet. Below that it drops out: a phone has one job on this screen. The
 * phone keeps the bar, but only the mark and Home / Market: language and theme
 * are one tap away on the page this screen leads to, and the field the visitor
 * came for should not sit under them. From `sm` up they come back.
 *
 * The (auth) layout still skips its own header on these two routes; see
 * AuthShell, which renders the `.cb` root and the cloth for them.
 *
 * In the app build there is no landing page to go home to (`homePath()` is the
 * shop), so Home would duplicate Market and only Market is shown.
 */
import { Link } from "@/i18n/navigation";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { UiRole } from "@/lib/auth/auth.types";
import { withRole } from "@/lib/auth/role-url";
import { cn } from "@/lib/utils";
import AuthBar from "@/components/auth/AuthBar";
import AuthShowcase from "@/components/auth/AuthShowcase";
import AuthAppDownloads from "@/components/auth/AuthAppDownloads";
import { IS_NATIVE_BUILD } from "@/lib/platform";
import "./carbon-auth.css";

interface AuthSplitShellProps {
  mode: "login" | "register";
  title: string;
  subtitle?: string;
  /**
   * Formerly a pill above the title. The sheet's tabs now say which side of
   * the pair this is, so it is accepted and not drawn.
   */
  eyebrow?: string;
  /** Step labels, in order. Omit to hide the stepper (terminal branches). */
  steps?: string[];
  /** 1-based index of the active step. */
  currentStep?: number;
  /**
   * Called with a 1-based step index when the visitor clicks a step they have
   * already been through. Steps ahead of the current one stay inert — they
   * depend on choices that haven't been made yet.
   */
  onStepSelect?: (step: number) => void;
  /** Tints the sheet and drives the pitch's copy. */
  role?: UiRole | null;
  children: React.ReactNode;
  /** Rendered under the sheet's perforation. */
  footer?: React.ReactNode;
}

function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect?: (step: number) => void;
}) {
  return (
    <ol className="cb-auth__steps">
      {steps.map((label, i) => {
        const n = i + 1;
        const isCurrent = n === current;
        const isDone = n < current;
        // Only completed steps are navigable: step 2 has no meaning until a
        // role has been picked on step 1.
        const isClickable = Boolean(onSelect) && isDone;

        const body = (
          <>
            <span className="cb-auth__step-n" aria-hidden="true">
              {isDone ? <Check className="h-3 w-3" strokeWidth={3} /> : n}
            </span>
            <span className="cb-print">{label}</span>
          </>
        );

        return (
          <li key={label}>
            {isClickable ? (
              <button
                type="button"
                onClick={() => onSelect?.(n)}
                className="cb-auth__step cb-auth__step--done"
              >
                {body}
              </button>
            ) : (
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={cn("cb-auth__step", isDone && "cb-auth__step--done")}
              >
                {body}
              </span>
            )}
            {i < steps.length - 1 && <span className="cb-auth__step-sep" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

export default function AuthSplitShell({
  mode,
  title,
  subtitle,
  steps,
  currentStep = 1,
  onStepSelect,
  role = null,
  children,
  footer,
}: AuthSplitShellProps) {
  const t = useTranslations("auth");

  return (
    <>
      <AuthBar />

      <div className="cb-auth__spread" data-play="true">
        <section
          aria-labelledby="auth-title"
          className={cn("cb-sheet cb-auth__sheet cb-rise", role && `cb-sheet--${role}`)}
        >
          {/* Two tabs on the sheet's edge: the current side of the pair is the
              sheet itself, the other one leads there, carrying the role the
              sheet is for (a vendor signing in who has no account yet lands on
              the vendor form). */}
          <nav className="cb-auth__tabs" aria-label={t("switchAria")}>
            <Link
              href={withRole("/login", role)}
              className="cb-auth__tab cb-print"
              aria-current={mode === "login" ? "page" : undefined}
            >
              {t("signInLink")}
            </Link>
            <Link
              href={withRole("/register", role)}
              className="cb-auth__tab cb-print"
              aria-current={mode === "register" ? "page" : undefined}
            >
              {t("createAccount")}
            </Link>
          </nav>

          <h1 id="auth-title" className="cb-display cb-auth__title">
            {title}
          </h1>
          {subtitle && <p className="cb-auth__sub">{subtitle}</p>}
          {steps && steps.length > 1 && (
            <Stepper steps={steps} current={currentStep} onSelect={onStepSelect} />
          )}

          <div className="cb-auth__body">{children}</div>

          {footer && <div className="cb-auth__foot">{footer}</div>}

          {/* The role's app, wherever the pitch (which carries it from `lg`
              up) is not shown. Last on the sheet: the form is what this screen
              is for. */}
          {!IS_NATIVE_BUILD && (
            <AuthAppDownloads
              role={role}
              tone="light"
              className="cb-auth__downloads flex flex-col items-center text-center"
            />
          )}
        </section>

        <aside className="cb-cloth cb-auth__pitch cb-rise" style={{ ["--i" as string]: 1 }}>
          <AuthShowcase mode={mode} role={role} />
        </aside>
      </div>
    </>
  );
}
