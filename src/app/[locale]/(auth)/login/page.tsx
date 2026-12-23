"use client";
import { useEffect, useState, Suspense } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalizedResolver } from "@/lib/auth/useLocalizedResolver";
import { useSearchParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  LoginSchema,
  type IdentifierType,
  type LoginFormValues,
} from "@/lib/auth/auth.schemas";
import { enterWorkspace, signIn, type SignInStep } from "@/lib/auth/auth.service";
import { addRoleReturnPath, validateReturnUrl } from "@/lib/auth/auth.redirect";
import { errorCodeOf } from "@/lib/auth/error-translator";
import { useLocale } from "@/lib/i18n-provider";
import { IS_NATIVE_BUILD } from "@/lib/platform";
import { localePath } from "@/i18n/routing";
import { ApiError, isUiRole, type UiRole, type Workspace } from "@/lib/auth/auth.types";
import { syncRoleParam, withRole } from "@/lib/auth/role-url";
import { mapApiErrors, parseRootType } from "@/lib/auth/form-errors";
import { sanitizePayload } from "@/lib/form/sanitize-payload";
import AuthSplitShell from "@/components/auth/AuthSplitShell";
import AuthFormField from "@/components/auth/AuthFormField";
import IdentifierTypeToggle from "@/components/auth/IdentifierTypeToggle";
import { PhoneField } from "@/components/ui/phone";
import { GlobalError } from "@/components/auth/GlobalError";
import RolePicker from "@/components/auth/RolePicker";
import CustomerMagicSignIn from "@/components/auth/CustomerMagicSignIn";
import WorkspacePicker from "@/components/auth/WorkspacePicker";

type Step = "role" | "customer" | "form" | "workspace";

/**
 * The `AUTH_WORKSPACE_UNAVAILABLE` hints that have words of their own here
 * (api-doc/auth/workspaces.md § Errors). `other_app` is absent on purpose: the
 * website lists every workspace, so it never hears it, and the generic message
 * covers it if it ever does.
 */
const WORKSPACE_HINTS = ["suspended", "business_unavailable", "no_workspace"] as const;
type WorkspaceHint = (typeof WORKSPACE_HINTS)[number];

function workspaceHintOf(err: unknown): WorkspaceHint | null {
  if (!(err instanceof ApiError) || err.code !== "AUTH_WORKSPACE_UNAVAILABLE") return null;
  const hint = err.details?.hint;
  return (WORKSPACE_HINTS as readonly unknown[]).includes(hint) ? (hint as WorkspaceHint) : null;
}

/** Shared entrance for whichever step is on screen. */
const stepMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
};

function LoginFormContent() {
  const t = useTranslations("auth");
  const tModal = useTranslations("modal");
  const tErrors = useTranslations("errors");
  const searchParams = useSearchParams();
  const returnParam = searchParams.get("return");
  const { locale } = useLocale();

  /**
   * Who is asking, and therefore whether the role picker is a question worth
   * putting to them.
   *
   * Two callers already know the answer. The app build is the shop and nothing
   * else — there is no vendor console in the APK — and anything that redirects
   * out of `/shop/**` is a shopper by construction, so the guard and the
   * middleware both append `?role=customer` on the way here (auth.guard.tsx,
   * middleware.ts). For either of them, opening on a four-way choice with only
   * one right answer is a step that exists to be dismissed.
   *
   * Note this is **context, not viewport**: a vendor signing in from the
   * marketing site on the same phone still gets the full picker. The screen
   * size was never what made the question redundant.
   */
  //
  // Frozen at mount: it describes how the visitor ARRIVED. The page writes the
  // picked role back into the URL (below), and picking "customer" on the
  // picker must not turn the page into the customer-only entry after the fact.
  const [customerOnly] = useState(
    () => IS_NATIVE_BUILD || searchParams.get("role") === "customer"
  );

  /**
   * A deep link to one role's sign-in, the way `/register?role=vendor` has
   * always opened the vendor form: `/login?role=vendor` opens on the vendor
   * sign-in form, the picker already answered. Read once, as initial state.
   */
  const [initialRole] = useState<UiRole | null>(() => {
    const param = searchParams.get("role");
    return customerOnly ? "customer" : isUiRole(param) ? param : null;
  });

  const [selectedRole, setSelectedRole] = useState<UiRole | null>(initialRole);
  const [step, setStep] = useState<Step>(
    initialRole === "customer" ? "customer" : initialRole ? "form" : "role"
  );

  /**
   * The address bar follows the screen: the role being signed in to is in the
   * URL, and the picker (or the form reached by "skip") carries none. So a
   * link copied from here opens exactly this screen. See `role-url.ts`.
   * Not in the app, which has no address bar and only the one role.
   */
  const urlRole: UiRole | null =
    step === "role" ? null : step === "customer" ? "customer" : selectedRole;
  useEffect(() => {
    if (!IS_NATIVE_BUILD) syncRoleParam(urlRole);
  }, [urlRole]);

  /**
   * The role a correct password was just refused for — see the note in
   * `onSubmit` — and, once the visitor accepts the way round it, the role to
   * add after they sign in with one the account does hold.
   *
   * Two pieces of state rather than one because they mean different things: the
   * first only words the banner, the second changes where signing in lands.
   * Nothing sets the second without a click.
   */
  const [missingRole, setMissingRole] = useState<UiRole | null>(null);
  const [addRoleAfterSignIn, setAddRoleAfterSignIn] = useState<UiRole | null>(null);

  /**
   * The `choose_workspace` answer: a single-use, five-minute ticket and the
   * places it can open. Dropped the moment it is used or abandoned — the server
   * spends the ticket on the first attempt, whatever the outcome.
   */
  const [choice, setChoice] = useState<{ ticket: string; workspaces: Workspace[] } | null>(null);
  const [pendingWorkspace, setPendingWorkspace] = useState<string | null>(null);

  /** Why there was nothing to enter, when the server said (see WORKSPACE_HINTS). */
  const [workspaceHint, setWorkspaceHint] = useState<WorkspaceHint | null>(null);

  /**
   * Where signing in goes. The `?return=` the page arrived with, unless the
   * visitor has since asked to add a role — that request is newer and was made
   * on this screen, so it wins.
   */
  const effectiveReturn = addRoleAfterSignIn
    ? addRoleReturnPath(locale, addRoleAfterSignIn)
    : returnParam;

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: useLocalizedResolver(zodResolver(LoginSchema)),
    defaultValues: { identifier_type: "phone", identifier: "", password: "" },
  });

  const identifierType = watch("identifier_type");

  /**
   * Clears the identifier field and any global error together.
   *
   * Two calls rather than one array: `clearErrors` types "root" separately
   * from field paths, so a mixed array only compiles behind a cast.
   */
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

  const handleRoleSelect = (role: UiRole) => {
    if (role === "customer") {
      setSelectedRole("customer");
      setStep("customer");
      return;
    }
    setSelectedRole(role);
    setStep("form");
  };

  const handleSkip = () => {
    setStep("form");
  };

  /** Back to the role picker, dropping the role the form is scoped to. */
  const handleBackToRole = () => {
    setSelectedRole(null);
    setStep("role");
  };

  /**
   * Where a customer lands once the magic code has set their cookies.
   *
   * The other three roles leave for their own subdomain, so `resolvePostLoginUrl`
   * hands back an absolute URL. A customer's "dashboard" is this very app, so
   * the destination is an internal path — and it has to carry the active locale
   * explicitly, or the middleware re-resolves a bare `/shop` against whatever
   * `NEXT_LOCALE` happens to say rather than the language being read.
   *
   * A full page load, like every other auth handoff here: the session providers
   * resolve on mount, not on route change, so a client-side push would land on
   * the shop still believing nobody is signed in.
   */
  const handleCustomerSignedIn = () => {
    // A `return` from the middleware's gate already carries its locale prefix.
    const safeReturn = validateReturnUrl(effectiveReturn);
    window.location.href = safeReturn ?? localePath(locale, "/shop");
  };

  /**
   * Act on what a correct password led to: leave for the destination, or put
   * the workspace choice on screen.
   */
  const followStep = (next: SignInStep) => {
    if (next.kind === "redirect") {
      window.location.href = next.url;
      return;
    }
    setChoice({ ticket: next.ticket, workspaces: next.workspaces });
    setStep("workspace");
  };

  /**
   * One place for every refusal on this page, from the form or from the
   * picker, so both land on the form with the same banner.
   */
  const showSignInError = (err: unknown) => {
    mapApiErrors(err, setError, tErrors);
    setWorkspaceHint(workspaceHintOf(err));
  };

  /**
   * Redeem the ticket for the picked workspace. A customer workspace signs in
   * here; any other is a handoff to its app.
   *
   * On a refusal the ticket is already spent, so the person goes back to the
   * form (still filled in) rather than to a picker that can only fail again.
   */
  const handlePickWorkspace = async (workspace: Workspace) => {
    if (!choice || pendingWorkspace) return;
    setPendingWorkspace(workspace.id);
    clearErrors("root");
    try {
      // Stays "pending" on success: the page is about to unload, and the
      // picker must not accept a second tap on a spent ticket meanwhile.
      followStep(await enterWorkspace(choice.ticket, workspace.id, effectiveReturn));
    } catch (err) {
      setPendingWorkspace(null);
      setChoice(null);
      setStep("form");
      showSignInError(err);
    }
  };

  const handleLeaveWorkspaceChoice = () => {
    setChoice(null);
    setStep("form");
  };

  const onSubmit = async (data: LoginFormValues) => {
    clearErrors("root");
    setWorkspaceHint(null);

    try {
      // `identifier_type` picks the input; the backend only wants the
      // identifier itself, already normalised to E.164 by LoginSchema.
      const credentials = {
        identifier: data.identifier,
        password: data.password,
      };

      const payload = sanitizePayload({
        ...credentials,
        role: selectedRole ?? undefined,
      });

      followStep(
        await signIn(payload as typeof data & { role?: UiRole }, effectiveReturn)
      );
    } catch (err) {
      showSignInError(err);

      /**
       * `AUTH_ROLE_NOT_FOUND` here means the password was RIGHT and the account
       * simply lacks the role picked — and only that. The backend answers it
       * after `bcrypt.compare` and after the status checks (AuthService.login),
       * so reaching it already proves the credential, and telling this visitor
       * about their own account's roles gives nothing away. A wrong password
       * never gets this far: it is `AUTH_INVALID_CREDENTIALS`, and must stay the
       * one answer for every other failure.
       *
       * The shared `errors.AUTH_ROLE_NOT_FOUND` stays generic on purpose — it is
       * also what `requireRole` answers for any 403 anywhere in the API.
       *
       * Remembered by value rather than read from `selectedRole` at render:
       * going back to the picker changes `selectedRole`, and the banner must
       * keep naming the role that was actually refused.
       */
      setMissingRole(errorCodeOf(err) === "AUTH_ROLE_NOT_FOUND" ? selectedRole : null);
    }
  };

  /**
   * Back to the picker to sign in with a role the account does hold, carrying
   * the refused one forward so signing in ends on `/add-role` with it chosen.
   *
   * The phone/email and password stay filled in — `handleBackToRole` only
   * changes the step, and react-hook-form keeps values across the unmount —
   * so the second attempt is one tap on the right role and one on "Sign in".
   */
  const handleAddMissingRole = () => {
    setAddRoleAfterSignIn(missingRole);
    clearErrors("root");
    handleBackToRole();
  };

  // ── Title / subtitle per step ──────────────────────────────────────────────
  /**
   * "Sign in", on every step, and nothing else.
   *
   * It used to be "Welcome back" for a vendor and "No password needed" for a
   * shopper. The first is a greeting, not a name for the screen; the second
   * describes the mechanism — which is the subtitle's job, and the subtitle
   * directly beneath it was already doing that job properly. A card whose
   * heading explains *how* to sign in makes the reader work out *what* the
   * screen is from the form underneath.
   *
   * The eyebrow pill is gone with it: it said "Sign in" too, and the title is
   * the better place for the only two words this screen needs.
   */
  const cardTitle = t("signIn");

  /**
   * The customer step used to stack three sentences before the first field: a
   * six-word title, a subtitle about shopping accounts, and then the actual
   * instruction inside the form. On a phone that is most of the screen spent
   * saying one thing three ways.
   *
   * It is one instruction now, and it is the subtitle — so the form below opens
   * on the identifier field. The instruction differs by platform: a magic link
   * opens the phone's browser, not this WebView, so the app is only told about
   * the half that works there.
   */
  // After "choose the role you already use", the picker's usual question is
  // replaced by what happens next, so the detour reads as a step forward.
  const cardSubtitle =
    step === "role"
      ? addRoleAfterSignIn
        ? t("roleMissing.pickerSubtitle", {
            role: tModal(`roles.${addRoleAfterSignIn}.label` as Parameters<typeof tModal>[0]),
          })
        : t("loginSubtitle")
      : step === "customer"
        ? IS_NATIVE_BUILD
          ? t("customerSignInCodeIntroApp")
          : t("customerSignInCodeIntroWeb")
        : step === "workspace"
          ? t("workspace.subtitle")
          : t("loginSubtitleForm");

  /**
   * A shopper signing in with a password: someone who once ran a password
   * reset, or a former staff member who became a shopper when their last
   * team seat ended (team accounts, O-24). They reach the form from the
   * customer step, and "back" returns them there rather than to the picker,
   * which the app does not even have.
   */
  const customerPassword = step === "form" && selectedRole === "customer";
  const handleBackFromForm = customerPassword ? () => setStep("customer") : handleBackToRole;

  // The customer branch is a whole different sign-in — a bot-issued link or
  // code, no password anywhere — so the two-step role/details rail does not
  // describe it and is not shown on it, nor on its password fallback.
  const showSteps = step !== "customer" && !customerPassword;

  return (
    <AuthSplitShell
      mode="login"
      title={cardTitle}
      subtitle={cardSubtitle}
      steps={showSteps ? [t("stepRole"), t("stepDetails")] : undefined}
      currentStep={step === "role" ? 1 : 2}
      onStepSelect={handleBackToRole}
      role={selectedRole}
      footer={
        // On the form step the "Create account" button below already carries
        // this, so it isn't repeated here; and the workspace step is for
        // someone who has just proved they have an account.
        step === "form" || step === "workspace" ? undefined : (
          <>
            {t("noAccount")}{" "}
            <Link
              // The same role across the pair: a vendor here is a vendor there.
              href={withRole("/register", selectedRole)}
              className="font-medium text-primary-600 hover:underline"
            >
              {t("createOne")}
            </Link>
          </>
        )
      }
    >
      <AnimatePresence mode="wait">
        {/* ── Step: role picker ───────────────────────────────────────────── */}
        {step === "role" && (
          <motion.div key="role" {...stepMotion}>
            <RolePicker
              selected={selectedRole}
              onSelect={handleRoleSelect}
              skipMessage={t("skipStep")}
              onSkip={handleSkip}
            />
          </motion.div>
        )}

        {/* ── Step: customer → passwordless, via the bot ──────────────────── */}
        {step === "customer" && (
          <motion.div key="customer" {...stepMotion}>
            <CustomerMagicSignIn
              onSignedIn={handleCustomerSignedIn}
              /* The escape hatch, and the reason `customerOnly` skips the
                 picker rather than deleting it: a vendor who followed a shop
                 link, or who simply bookmarked `?role=customer`, is one tap
                 from the choice they actually wanted. Absent in the app, where
                 there is no other role to reach. */
              onBack={IS_NATIVE_BUILD ? undefined : handleBackToRole}
              backLabel={customerOnly ? t("signInOtherRole") : undefined}
            />
            {/* The way in for a shopper who holds a password — above all a
                former team member, whose business app sends them here as a
                shopper (O-24) and who may never have used the bot. Quiet,
                because most shoppers have no password at all. */}
            <button
              type="button"
              onClick={() => setStep("form")}
              className="mt-5 w-full text-center text-xs font-medium text-[var(--text-muted)] underline-offset-4 transition-colors hover:text-primary-600 hover:underline"
            >
              {t("passwordInstead")}
            </button>
          </motion.div>
        )}

        {/* ── Step: choose a workspace (team accounts) ───────────────────── */}
        {step === "workspace" && choice && (
          <motion.div key="workspace" {...stepMotion}>
            <WorkspacePicker
              workspaces={choice.workspaces}
              pending={pendingWorkspace}
              onPick={handlePickWorkspace}
              onBack={handleLeaveWorkspaceChoice}
            />
          </motion.div>
        )}

        {/* ── Step: login form ────────────────────────────────────────────── */}
        {step === "form" && (
          <motion.form
            key="form"
            {...stepMotion}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-7"
          >
            {/* Role pill */}
            {selectedRole && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-muted)]">
                  {t("signingInAs")}
                </span>
                <button
                  type="button"
                  onClick={handleBackFromForm}
                  className="rounded-full bg-[var(--accent-light)] px-2.5 py-1 font-display text-xs font-semibold capitalize text-primary-600 transition-colors hover:bg-primary-100"
                >
                  {tModal(`roles.${selectedRole}.label` as Parameters<typeof tModal>[0])} ↩
                </button>
              </div>
            )}

            {/* Identifier — phone or email, each with the input it deserves. */}
            <div className="flex flex-col gap-3">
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
                    />
                  )}
                />
              ) : (
                <AuthFormField
                  variant="floating"
                  // Not `emailLabel` — that one is suffixed "(optional)" for
                  // registration, and here it is the credential.
                  label={t("emailLabelLogin")}
                  type="email"
                  autoComplete="username"
                  placeholder={t("emailPlaceholder")}
                  required
                  {...register("identifier", {
                    onChange: () => { clearErrors("identifier"); clearErrors("root"); },
                  })}
                  error={errors.identifier?.message}
                />
              )}
            </div>

            <div className="flex flex-col gap-2">
              <AuthFormField
                variant="floating"
                label={t("passwordLabel")}
                type="password"
                autoComplete="current-password"
                placeholder={t("passwordPlaceholder")}
                required
                {...register("password", {
                  onChange: () => { clearErrors("password"); clearErrors("root"); },
                })}
                error={errors.password?.message}
              />
              {/* A dead button until now — `POST /auth/forgot-password` did not
                  exist, and the aria-label said so. It exists, so this is a link. */}
              <Link
                href="/forgot-password"
                className="self-end text-xs text-[var(--text-muted)] transition-colors hover:text-primary-600"
                aria-label={t("forgotPasswordAria")}
              >
                {t("forgotPassword")}
              </Link>
            </div>

            {(() => {
              const { errorCode, requestId, category } = parseRootType(
                errors.root?.type as string | undefined
              );
              // See the note in `onSubmit` for why naming the role is safe here.
              const refused = errorCode === "AUTH_ROLE_NOT_FOUND" ? missingRole : null;
              const hint = errorCode === "AUTH_WORKSPACE_UNAVAILABLE" ? workspaceHint : null;
              return (
                <GlobalError
                  message={
                    refused
                      ? t("roleMissing.body", {
                          role: tModal(`roles.${refused}.label` as Parameters<typeof tModal>[0]),
                        })
                      : errorCode === "ROLE_CLOSED"
                        ? // A former staff member who had closed a customer
                          // account before (O-24). The shared errors entry is
                          // worded for add-role ("this role…"); to this person
                          // the customer profile is the account. Terminal —
                          // nothing on this page retries it.
                          t("signInRoleClosed")
                        : hint
                          ? t(`signInHint.${hint}`)
                          : errors.root?.message
                  }
                  requestId={requestId}
                  errorCode={errorCode}
                  category={category}
                  action={
                    refused ? (
                      <button
                        type="button"
                        onClick={handleAddMissingRole}
                        className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4 hover:text-red-700"
                      >
                        {t("roleMissing.action")}
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    ) : undefined
                  }
                />
              );
            })()}

            {/* One action, one aside. Registration used to sit beside sign-in
                as a second solid button, which gave the page two things of
                equal weight to choose between; it now reads as the quiet
                alternative it is, in the same key as "Forgot password?".

                Quiet is not the same as cramped, though. At `text-xs` and 12px
                under a full-width button it sat inside the button's glow, which
                made the one escape route off this screen both hard to read and
                hard to hit. It keeps the secondary weight and gets the size and
                the clearance of something meant to be used. */}
            <div className="mt-2 flex flex-col gap-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? t("signingIn") : t("signIn")}
                {!isSubmitting && <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />}
              </button>
              <Link
                href={withRole("/register", selectedRole)}
                className="self-center px-2 py-1 text-sm font-medium text-[var(--text-secondary)] underline-offset-4 transition-colors hover:text-primary-600 hover:underline"
              >
                {t("createAccount")}
              </Link>
            </div>

            {!selectedRole && (
              <button
                type="button"
                onClick={() => setStep("role")}
                className="flex items-center justify-center gap-1.5 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t("chooseDifferentRole")}
              </button>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--text-muted)]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
