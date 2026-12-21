import type { UiRole } from "./auth.types";

/**
 * `?role=` on the sign-in and sign-up pages: one URL per screen.
 *
 * `/register?role=vendor` has always opened straight on the vendor form, and
 * `/login?role=vendor` now opens on the vendor sign-in form the same way. The
 * other half of the contract is that the address bar follows the picker: a
 * role chosen on the page is written into the URL, and going back to the
 * picker takes it out again. So whatever the visitor sees is what a copied
 * link opens, which is what someone guiding a partner by link needs.
 */

/** A path with `?role=` added, or left bare when there is no role. */
export function withRole(path: string, role: UiRole | null | undefined): string {
  return role ? `${path}?role=${role}` : path;
}

/**
 * The current URL with `role` set to `role`, or removed when it is null.
 * Every other parameter (`return`, `ref`, `vendorKind`) is kept as it was.
 * Returns null when the URL already says exactly that.
 */
export function urlWithRole(href: string, role: UiRole | null): string | null {
  const url = new URL(href);
  if (url.searchParams.get("role") === role) return null;
  if (role) url.searchParams.set("role", role);
  else url.searchParams.delete("role");
  return url.pathname + url.search + url.hash;
}

/**
 * Rewrites the address bar to `urlWithRole`, in place.
 *
 * `replaceState`, not a navigation: the page already shows this role, so
 * nothing should re-render or re-fetch, and the back button should still leave
 * the page rather than walk back through every card the visitor tapped. The
 * App Router keeps `useSearchParams` in step with a native `replaceState`, and
 * its docs pass `null` as the state, which it then fills with its own.
 */
export function syncRoleParam(role: UiRole | null): void {
  if (typeof window === "undefined") return;
  const next = urlWithRole(window.location.href, role);
  if (next !== null) window.history.replaceState(null, "", next);
}
