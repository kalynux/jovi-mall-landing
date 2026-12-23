"use client";
/**
 * `/auth/handoff?code=…`: arriving from another Wi-Mall app already signed in.
 *
 * The vendor and agency dashboards send a person here (`STOREFRONT_URL/auth/
 * handoff?code=…`) when they pick their customer workspace (team accounts,
 * api-doc/auth/workspaces.md § POST …/handoff/redeem). The code lasts 60
 * seconds, works once, and is the credential, so:
 *
 * - it is read once, then scrubbed from the address bar and history before
 *   anything else happens;
 * - it is posted exactly once (StrictMode runs effects twice in development,
 *   and a second post would show the person the failure of a spent code);
 * - a refusal is never retried. `AUTH_HANDOFF_CODE_INVALID` covers unknown,
 *   spent and expired alike, and the way on is to sign in.
 *
 * A spinner, not a button: the person already chose this in the other app.
 */
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import AuthCard from "@/components/auth/AuthCard";
import { redeemHandoff } from "@/lib/auth/auth.api";
import { resolvePostLoginUrl } from "@/lib/auth/auth.redirect";
import { translateError } from "@/lib/auth/error-translator";
import { useLocale } from "@/lib/i18n-provider";
import { localePath } from "@/i18n/routing";

type State = "redeeming" | "no-code" | "failed";

function HandoffContent() {
  const t = useTranslations("auth.handoff");
  const tErrors = useTranslations("errors");
  const { locale } = useLocale();
  const searchParams = useSearchParams();

  // Captured once: scrubbing the URL below feeds back into `useSearchParams`,
  // which would otherwise read `null` on the next render.
  const [code] = useState(() => searchParams.get("code"));
  const [state, setState] = useState<State>(code ? "redeeming" : "no-code");
  const [failure, setFailure] = useState<string | null>(null);
  const redeemed = useRef(false);

  useEffect(() => {
    if (!code || redeemed.current) return;
    redeemed.current = true;

    // Out of the address bar and out of history: a code left there is a
    // credential anyone with the device, or a synced history, could read.
    window.history.replaceState(window.history.state, "", window.location.pathname);

    redeemHandoff(code)
      .then(({ role }) => {
        // A full page load, as after every sign-in here: the session providers
        // resolve on mount. The dashboards only ever hand the customer
        // workspace to this site, but a code names the workspace, so follow it.
        window.location.href =
          role === "customer" ? localePath(locale, "/shop") : resolvePostLoginUrl(role, null);
      })
      .catch((err: unknown) => {
        setFailure(translateError(tErrors, err, tErrors("AUTH_HANDOFF_CODE_INVALID")));
        setState("failed");
      });
    // Deliberately once: `locale` and the translators cannot change what a
    // single-use code means, and re-running would post it twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (state === "redeeming") {
    return (
      <AuthCard title={t("title")}>
        <div className="flex flex-col items-center gap-4 py-6 text-center" role="status" aria-live="polite">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" aria-hidden="true" />
          <p className="text-sm text-[var(--text-secondary)]">{t("redeeming")}</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("failedTitle")}>
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
          <AlertCircle className="h-7 w-7 text-red-500" aria-hidden="true" />
        </div>
        <p className="text-sm text-[var(--text-secondary)]" role="alert">
          {state === "no-code" ? t("missingCode") : failure}
        </p>
        <Link href="/login" className="btn-primary mt-1 flex w-full items-center justify-center">
          {t("signIn")}
        </Link>
      </div>
    </AuthCard>
  );
}

export default function HandoffPage() {
  return (
    <Suspense fallback={null}>
      <HandoffContent />
    </Suspense>
  );
}
