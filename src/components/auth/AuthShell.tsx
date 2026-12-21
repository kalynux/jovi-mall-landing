"use client";
/**
 * Auth chrome — minimal, no landing Navbar.
 *
 * Two shapes share this shell:
 *  - /login and /register render AuthSplitShell, which carries its own bar
 *    (logo, Home, Market, locale/theme). This shell gives them the Carbon Book
 *    root and its cloth and nothing else — a second header would duplicate it.
 *  - every other auth route (add-role, verify-email, auth-me, forgot-password)
 *    gets the same cloth and AuthBar here, with its AuthCard as one sheet.
 *
 * Both are the Carbon Book (components/auth/carbon-auth.css). `auth-frame`
 * keeps the app's safe-area insets.
 *
 * "use client" is required to read the pathname. It lives here rather than on the route layout so
 * that layout can stay a server component and export the noindex metadata.
 */
import { usePathname } from "@/i18n/navigation";
import { normalizePath } from "@/lib/shop/shop.routes";
import AuthBar from "@/components/auth/AuthBar";

/** Routes whose page supplies its own full-bleed shell. */
const SPLIT_ROUTES = ["/login", "/register"];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  /**
   * Normalised, and it has to be.
   *
   * The app build sets `trailingSlash: true`, so `usePathname()` answers
   * "/login/" on a device while SPLIT_ROUTES is written "/login". The plain
   * comparison was therefore false in the app and true on the web — which put
   * the header BACK on the one screen that had just been redesigned without
   * one: a logo, a language menu and a theme toggle across the top of the
   * app's sign-in page, above a card that already knew not to draw them.
   *
   * Same trap as the bottom tab bar's, and the same fix — see `normalizePath`.
   */
  const isSplit = SPLIT_ROUTES.includes(normalizePath(pathname));

  if (isSplit) {
    return (
      // The Carbon Book: the screen is the cloth cover and AuthSplitShell lays
      // the form on it as a sheet (components/auth/carbon-auth.css).
      <main id="main-content" className="cb cb-auth auth-frame">
        <div className="cb-cloth cb-auth__cloth" aria-hidden="true" />
        {children}
      </main>
    );
  }

  // Every other auth screen: the same cloth and bar, and the page's AuthCard
  // as a single sheet on it.
  return (
    <main id="main-content" className="cb cb-auth auth-frame">
      <div className="cb-cloth cb-auth__cloth" aria-hidden="true" />
      <AuthBar />
      <div className="cb-auth__single" data-play="true">
        {children}
      </div>
    </main>
  );
}
