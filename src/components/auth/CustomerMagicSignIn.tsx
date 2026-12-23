"use client";
/**
 * CustomerMagicSignIn — the customer's whole sign-in, which has no password in
 * it anywhere.
 *
 * A customer account is created with a system-generated password that is hashed
 * and disclosed to nobody, including the customer, so `POST /auth/login` can
 * only ever refuse them (api-doc/auth/customer-auth.md). They send `/login` to
 * the WhatsApp or Telegram bot instead and get **two credentials for one
 * session**:
 *
 *   - a magic LINK, for the phone already in their hand — redeemed by the
 *     `/login/magic` page, not here;
 *   - an 8-character CODE, for the desktop in front of them when WhatsApp is on
 *     a phone across the room — redeemed by the form below.
 *
 * Both expire in 10 minutes, spending either kills the other, and a failed
 * attempt spends the code too — so every refusal here means "send /login
 * again", never "try that again".
 *
 * ── Why the bot buttons are behind a dialog ──────────────────────────────────
 *
 * They used to open the screen: two full-width CTAs, a command hint and an "or"
 * rule, all above the form that actually signs anyone in. That is the wrong
 * order of business for the common case — a returning shopper already has the
 * code in the other app and only wants somewhere to type it. So the form is the
 * screen now, and getting a fresh code is an action *on the code field*: the
 * "Get code" pill inside it opens the two bot links, one row, one instruction.
 *
 * ── Guide, don't tell (owner, 2026-12-23) ───────────────────────────────────
 *
 * The dialog draws the round trip instead of describing it (BotCodeGuide), and
 * the form picks the user up when they come back from the bot: the code field
 * is marked and focused, the pill becomes Paste, and pasting the bot's whole
 * message keeps only the code. Nobody has to remember where the code goes.
 */
import { useCallback, useEffect, useState, type ClipboardEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalizedResolver } from "@/lib/auth/useLocalizedResolver";
import { Loader2, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  MagicCodeSchema,
  type IdentifierType,
  type MagicCodeFormValues,
} from "@/lib/auth/auth.schemas";
import { magicCodeSignIn } from "@/lib/auth/auth.api";
import { mapApiErrors, parseRootType } from "@/lib/auth/form-errors";
import { BOT_COMMANDS, buildTelegramUrl, buildWhatsAppUrl } from "@/lib/constants";
import ResponsiveDialog from "@/components/ui/ResponsiveDialog";
import { useHydrated } from "@/lib/use-hydrated";
import { extractSignInCode, looksLikeMessage } from "@/lib/auth/sign-in-code";
import { cn } from "@/lib/utils";
import BotCodeGuide from "./BotCodeGuide";
import AuthFormField from "./AuthFormField";
import IdentifierTypeToggle from "./IdentifierTypeToggle";
import { GlobalError } from "./GlobalError";
import { PhoneField } from "@/components/ui/phone";

interface CustomerMagicSignInProps {
  /** Called once the cookies are set. The page decides where to send them. */
  onSignedIn: () => void;
  /**
   * Called when the user backs out to the role picker. Omit to hide the control
   * entirely — the app build has no other role to back out to.
   */
  onBack?: () => void;
  /** Names what backing out leads to. Defaults to the role picker's wording. */
  backLabel?: string;
}

export default function CustomerMagicSignIn({
  onSignedIn,
  onBack,
  backLabel,
}: CustomerMagicSignInProps) {
  const t = useTranslations("auth");
  const tErrors = useTranslations("errors");

  const waUrl = buildWhatsAppUrl(BOT_COMMANDS.login);
  // Null when NEXT_PUBLIC_TELEGRAM_BOT_NAME is unset. Telegram cannot pre-fill
  // a message anyway, so the command is shown as text either way and an absent
  // link costs the user nothing but a tap.
  const telegramUrl = buildTelegramUrl();

  const [helpOpen, setHelpOpen] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    watch,
    setFocus,
    control,
    formState: { errors, isSubmitting },
  } = useForm<MagicCodeFormValues>({
    resolver: useLocalizedResolver(zodResolver(MagicCodeSchema)),
    defaultValues: { identifier_type: "phone", identifier: "", code: "" },
  });

  const identifierType = watch("identifier_type");
  const codeValue = watch("code");

  /**
   * Waiting for the code: they have left for the bot and the field is still
   * empty. This is the state the form guides from.
   */
  const awaitingCode = codeSent && !codeValue;

  // Clipboard reads exist only in a browser, and not in every one (Firefox
  // keeps readText from pages). Without it the pill stays "Get code".
  const hydrated = useHydrated();
  const canReadClipboard =
    hydrated && typeof navigator !== "undefined" && !!navigator.clipboard?.readText;

  /** Put a code in the field as if typed, clearing the errors typing clears. */
  const fillCode = useCallback(
    (code: string) => {
      setValue("code", code, { shouldDirty: true });
      clearErrors(["code", "root"] as never);
    },
    [setValue, clearErrors]
  );

  /**
   * Coming back from WhatsApp or Telegram is the moment to point at the field.
   * Focus only on return, never while leaving: focusing first would raise the
   * phone keyboard over the very button they were about to tap.
   */
  useEffect(() => {
    if (!awaitingCode) return;
    const onReturn = () => {
      if (document.visibilityState === "visible") setFocus("code");
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, [awaitingCode, setFocus]);

  /** Paste: the clipboard's code, or failing that, the field and the keyboard. */
  const pasteCode = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const code = looksLikeMessage(text) ? extractSignInCode(text) : text.trim();
      if (code) {
        fillCode(code);
        return;
      }
    } catch {
      // Refused or unsupported: the system paste in the field still works.
    }
    setFocus("code");
  };

  /** Pasting the whole bot message into the field keeps only the code. */
  const onCodePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!looksLikeMessage(text)) return;
    const code = extractSignInCode(text);
    if (!code) return;
    e.preventDefault();
    fillCode(code);
  };

  const leaveForBot = () => {
    setCodeSent(true);
    setHelpOpen(false);
  };

  const clearIdentifierErrors = () => {
    clearErrors("identifier");
    clearErrors("root");
  };

  /** Switching kind clears the value — a phone number is not a draft email. */
  const handleIdentifierType = (next: IdentifierType) => {
    setValue("identifier_type", next);
    setValue("identifier", "");
    clearIdentifierErrors();
  };

  const onSubmit = async (data: MagicCodeFormValues) => {
    clearErrors("root");
    try {
      // The code goes up exactly as typed. The server already forgives case,
      // spacing, dashes, O/0 and I/L; a second opinion here could only disagree
      // with the first (api-doc/auth/magic-login.md).
      await magicCodeSignIn(data.identifier, data.code);
      onSignedIn();
    } catch (err) {
      mapApiErrors(err, setError, tErrors);
    }
  };

  const { errorCode, requestId, category } = parseRootType(
    errors.root?.type as string | undefined
  );

  const botCommandLine = t.rich("customerGetCodeBody", {
    command: BOT_COMMANDS.login,
    code: (chunks) => (
      <code dir="ltr" className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
        {chunks}
      </code>
    ),
  });

  return (
    <div className="flex flex-col gap-5">
      {/* No instruction line here: the page heading carries it, so the form
          starts at the first field rather than at a third sentence. */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <IdentifierTypeToggle
            value={identifierType}
            onChange={handleIdentifierType}
            groupLabel={t("identifierTypeLabel")}
            labels={{
              phone: t("identifierTypePhone"),
              email: t("identifierTypeEmail"),
            }}
          />

          {identifierType === "phone" ? (
            <Controller
              name="identifier"
              control={control}
              render={({ field }) => (
                <PhoneField
                  label={t("phoneLabel")}
                  required
                  autoComplete="username"
                  name={field.name}
                  value={field.value ?? ""}
                  onChange={(next) => {
                    field.onChange(next);
                    clearIdentifierErrors();
                  }}
                  onBlur={field.onBlur}
                  inputRef={field.ref}
                  error={errors.identifier?.message}
                  hint={t("customerSignInIdentifierHint")}
                />
              )}
            />
          ) : (
            <AuthFormField
              variant="floating"
              label={t("emailLabelLogin")}
              type="email"
              autoComplete="username"
              placeholder={t("emailPlaceholder")}
              required
              hint={t("customerSignInIdentifierHint")}
              {...register("identifier", { onChange: clearIdentifierErrors })}
              error={errors.identifier?.message}
            />
          )}
        </div>

        {/* The code field carries its own way of obtaining a code. The hint
            tooltip that used to sit at this edge is gone with it — the pill
            needs the room, and what the hint said now lives in the dialog. */}
        <div className="cb-await" data-awaiting={awaitingCode || undefined}>
        <AuthFormField
          variant="floating"
          label={t("customerCodeLabel")}
          type="text"
          inputMode="text"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={t("customerCodePlaceholder")}
          required
          maxLength={32}
          className="font-mono tracking-[0.18em]"
          trailingAction={
            awaitingCode && canReadClipboard
              ? { label: t("customerPasteCode"), onClick: pasteCode }
              : {
                  label: t("customerGetCode"),
                  onClick: () => setHelpOpen(true),
                  expanded: helpOpen,
                }
          }
          onPaste={onCodePaste}
          {...register("code", {
            onChange: () => clearErrors(["code", "root"] as never),
          })}
          error={errors.code?.message}
        />
          {/* The handwritten pointer: the same voice as the dialog's notes, so
              the last step of the picture lands on the real field. */}
          {awaitingCode && (
            <p className="cb-await__note cb-pen" aria-live="polite">
              {t("customerAwaitingNote")}
            </p>
          )}
        </div>

        <GlobalError
          message={errors.root?.message}
          requestId={requestId}
          errorCode={errorCode}
          category={category}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? t("signingIn") : t("signIn")}
          {!isSubmitting && <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />}
        </button>

        {/* Shown once they have actually left for the bot: at that point the
            most likely next problem is a code that has already aged out, and
            the remedy is another `/login`, never a retry of the same one. */}
        {codeSent && (
          <p className="text-center text-xs leading-relaxed text-[var(--text-muted)]">
            {t("customerCodeExpiryNote")}{" "}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className={cn(
                "font-semibold text-[var(--text-primary)] underline underline-offset-2",
                "hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              )}
            >
              {t("customerGetNewCode")}
            </button>
          </p>
        )}
      </form>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="self-center text-xs text-[var(--text-muted)] transition-colors hover:text-primary-600"
        >
          {backLabel ?? t("customerWaBack")}
        </button>
      )}

      {/* ── "Get code" ──────────────────────────────────────────────────────
          The round trip drawn as a three-line chat, so it is understood by
          looking (BotCodeGuide). It shows the bot's reply now: the owner asked
          for a popup that guides rather than tells, and the reply is the one
          step people could not picture. The panel is a sheet of the book
          (`cb cb-modal`) because it portals out of the page's `.cb`. */}
      <ResponsiveDialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={t("customerGetCodeTitle")}
        className="cb cb-modal sm:max-w-[27rem]"
      >
        <BotCodeGuide
          command={BOT_COMMANDS.login}
          exampleCode={t("customerCodePlaceholder")}
          srSummary={botCommandLine}
          waUrl={waUrl}
          telegramUrl={telegramUrl}
          onLeave={leaveForBot}
        />
      </ResponsiveDialog>
    </div>
  );
}
