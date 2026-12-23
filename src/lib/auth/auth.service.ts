import type {
    AuthState,
    Handoff,
    LoginPayload,
    LoginResponse,
    Workspace,
    RegisterPayload,
    AddRolePayload,
    AuthUser,
    RawAuthUser,
    Role,
} from "./auth.types";
import { AuthError } from "./auth.types";
import * as api from "./auth.api";

// ─── Normalization ───────────────────────────────────────────────────────────

/**
 * Converts the raw wire `data.user` object into the app-facing `AuthUser`.
 *
 * The backend returns `{ _id, login_phone, login_email, roles, status }` and
 * reports the active role in the sibling top-level `role` field — never on the
 * user object. This is the single place that reconciles the two.
 */
export function normalizeUser(raw: RawAuthUser, activeRole: Role): AuthUser {
    return {
        id: raw._id,
        phone: raw.login_phone,
        email: raw.login_email ?? undefined,
        roles: raw.roles,
        activeRole,
        status: raw.status,
    };
}
import {
    resolvePostLoginUrl,
    resolveOnboardingUrl,
    getRoleUrl,
} from "./auth.redirect";

// ─── Session Restore ─────────────────────────────────────────────────────────

/**
 * What asking the server about the session told us.
 *
 * ── Why "we could not ask" is its own answer ─────────────────────────────────
 *
 * This used to return a bare `AuthState`, and every failure — a 401, a 5xx, a
 * timed-out request, a phone that lost signal mid-call — collapsed into
 * `status: "unauthenticated"`. The comment called it "fail safe". For a
 * shopping session it is the opposite: `useAuthGuard` reads that status and
 * redirects, so one dropped request on a 3G connection took a signed-in shopper
 * to the sign-in page while their refresh token was good for another month.
 * That is the "logged out every few minutes" report.
 *
 * Only the server can end a session. If we could not reach it, we have learned
 * nothing, and the honest answer is `unreachable` — which the caller can
 * respond to by keeping the session it already has.
 */
export type SessionOutcome =
    /** The server answered, and the caller is signed in as this user. */
    | { kind: "session"; state: AuthState }
    /** The server answered, and the session is over. Only 401/403 lands here. */
    | { kind: "signed-out" }
    /** We never got a usable answer. Says nothing about the credential. */
    | { kind: "unreachable"; error: unknown };

/**
 * Verifies the current session by calling GET /api/auth/me.
 *
 * On the cookie path the backend silently refreshes the access cookie from the
 * refresh cookie, so an expired access token never surfaces here at all. On the
 * bearer path `lib/api/client.ts` rotates and retries, and throws `OfflineError`
 * rather than the original 401 when it could not complete that rotation — which
 * is what keeps a connectivity failure out of the `signed-out` branch below.
 *
 * Never throws.
 */
export async function restoreSession(): Promise<SessionOutcome> {
    try {
        const { user, role, role_entity } = await api.getMe();
        return {
            kind: "session",
            state: {
                user: normalizeUser(user, role),
                role,
                role_entity,
                status: "authenticated",
            },
        };
    } catch (err) {
        /**
         * 401 and 403 are the server's verdict on the credential, and the only
         * two that end a session.
         *
         * 403 belongs here beside 401 because a suspended or closed account
         * (`AUTH_ACCOUNT_SUSPENDED`, `AUTH_ACCOUNT_CLOSED`) answers 403, and
         * re-authenticating will not help — but neither will retrying, so
         * holding the session open would leave the shopper looking at a
         * storefront that refuses every action.
         */
        if (err instanceof AuthError && (err.statusCode === 401 || err.statusCode === 403)) {
            return { kind: "signed-out" };
        }

        // Everything else — `OfflineError`, a bare `TypeError` from fetch, a
        // 5xx, a timeout. The credential is untouched.
        if (process.env.NODE_ENV !== "production") {
            console.warn("[auth.service] could not verify the session:", err);
        }
        return { kind: "unreachable", error: err };
    }
}

// ─── Login ───────────────────────────────────────────────────────────────────

/**
 * What a correct password leads to (team accounts, api-doc/auth/workspaces.md):
 * somewhere to send the browser, or a choice the person has to make first.
 */
export type SignInStep =
    | { kind: "redirect"; url: string }
    | { kind: "choose"; ticket: string; workspaces: Workspace[] };

/**
 * Where a handoff to another app goes.
 *
 * The server's `url` is used as given — it carries the one-time code the other
 * app redeems — with two exceptions:
 *
 * - **agent**: the server answers the agent app's plain URL, and
 *   `agent.wi-mall.com` is an App Links host that 404s in every browser. The
 *   same rule every other agent destination here follows (`getRoleUrl`) sends
 *   anyone the link cannot open in the app to `/apps#agent` instead.
 * - **no url** (the server has no address for that app): that app's home,
 *   which asks them to sign in there. "Open the other app" in words would be a
 *   dead end on a page with no link.
 */
export function handoffDestination(handoff: Handoff): string {
    if (handoff.app === "agent") return getRoleUrl("agent");
    if (handoff.url) return handoff.url;
    return getRoleUrl(handoff.app === "customer" ? "customer" : handoff.app);
}

/** Turns any of the login / workspace answers into the next step. */
function nextStep(res: LoginResponse, returnParam?: string | null): SignInStep {
    if (res.step === "choose_workspace") {
        return { kind: "choose", ticket: res.ticket, workspaces: res.workspaces };
    }
    if (res.step === "handoff") {
        // `return` was a page on THIS site; the other app has its own home.
        return { kind: "redirect", url: handoffDestination(res.handoff) };
    }
    return { kind: "redirect", url: resolvePostLoginUrl(res.role, returnParam) };
}

/**
 * Signs in with a password and says what comes next.
 *
 * Always sends `app: "website"`: this site lists every workspace a person
 * has, signs in itself only to the customer one, and hands the rest off.
 *
 * A former staff member whose last seat is gone (O-24) needs nothing special
 * here — the server gives them the customer role and this answers an
 * ordinary customer sign-in.
 *
 * Throws ApiError / AuthError on login failure (handled by the calling form).
 */
export async function signIn(
    payload: LoginPayload,
    returnParam?: string | null
): Promise<SignInStep> {
    return nextStep(await api.login({ ...payload, app: "website" }), returnParam);
}

/**
 * Redeems a `choose_workspace` ticket for the picked workspace.
 *
 * The ticket is spent by this call whatever happens, so the caller must send
 * a refusal back to the sign-in form rather than offer the picker again.
 */
export async function enterWorkspace(
    ticket: string,
    workspaceId: string,
    returnParam?: string | null
): Promise<SignInStep> {
    return nextStep(await api.chooseWorkspace(ticket, workspaceId), returnParam);
}

// ─── Register ────────────────────────────────────────────────────────────────

/**
 * Registers a new user and returns the onboarding URL for the new role.
 *
 * Throws ApiError / AuthError on registration failure.
 */
export async function registerAndGetRedirect(
    payload: RegisterPayload
): Promise<string> {
    const { role } = await api.register(payload);
    return resolveOnboardingUrl(role as Exclude<Role, "admin">);
}

// ─── Add Role ────────────────────────────────────────────────────────────────

/**
 * Adds a new role and returns the updated user, the new role, and where to send
 * the browser once the caller has confirmed.
 *
 * Throws ApiError / AuthError on failure.
 */
export async function addRoleAndGetRedirect(payload: AddRolePayload): Promise<{
    user: AuthUser;
    newRole: Role;
    redirectUrl: string;
}> {
    const { user, role } = await api.addRole(payload);
    return {
        user: normalizeUser(user, role),
        newRole: role,
        redirectUrl: resolveOnboardingUrl(role as Exclude<Role, "admin">),
    };
}

/**
 * Redirects the user to a role's /onboarding after they confirm role switch.
 */
export function redirectToOnboarding(role: Role): void {
    window.location.href = getRoleUrl(role, "/onboarding");
}

// ─── Role Switch ─────────────────────────────────────────────────────────────

/**
 * Switches the active session role and returns that role's dashboard URL.
 *
 * Throws AuthError on failure.
 */
export async function switchRoleAndGetRedirect(role: Role): Promise<string> {
    await api.switchRole(role);
    return getRoleUrl(role);
}

// ─── Logout ──────────────────────────────────────────────────────────────────

/**
 * Logs out the user by instructing the backend to expire both cookies,
 * then redirects to the landing home page — or to `to`, when the caller knows
 * where the visitor is headed next.
 *
 * `to` exists for one caller today: the shop's "you're signed in as a vendor"
 * screen, whose whole point is that the next step is the CUSTOMER sign-in.
 * Dropping that visitor on the marketing home would leave them to find the
 * shop and its sign-in again. It must be a full, already-localised path
 * (`localePath()`), because this is a page load and not a next-intl push.
 */
export async function logoutAndRedirect(to = "/"): Promise<void> {
    try {
        await api.logout();
    } catch {
        // Even if logout API fails, clear local state and redirect
    }
    /**
     * The default, `"/"`, means two different things, and both are right.
     *
     * On the web it is the marketing home. In the app it is `out/index.html` —
     * the locale bootstrap `build-native.mjs` writes — which reads the stored
     * language and replaces itself with `/{locale}/shop/`.
     *
     * That bootstrap is why this is not `"/shop"`. The app build prefixes every
     * locale (there is no middleware on a device to rewrite an unprefixed path),
     * so `/shop` is a URL the export never wrote and a signed-out shopper would
     * land on a 404. Going through the bootstrap also re-resolves the language,
     * which is the correct behaviour for a session ending.
     */
    window.location.href = to;
}
