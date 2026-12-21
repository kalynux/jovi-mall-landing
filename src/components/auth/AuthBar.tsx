"use client";
/**
 * The bar across the top of every auth screen, on the Carbon Book's cloth:
 * the wordmark, the two ways back into the site (Home and Market), then
 * language and theme (from `sm` up; a phone keeps the field it came for above
 * the fold, and both are one tap away on the page this screen leads to).
 *
 * In the app build there is no landing page to go home to (`homePath()` is the
 * shop), so Home would duplicate Market and only Market is shown.
 *
 * Styles: components/auth/carbon-auth.css. Must render inside a `.cb` root.
 */
import { Link } from "@/i18n/navigation";
import { House, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import { BRAND } from "@/lib/constants";
import { IS_NATIVE_BUILD } from "@/lib/platform";
import WiMallMark from "@/components/brand/WiMallMark.generated";
import AuthPageControls from "@/components/auth/AuthPageControls";
import { homePath, SHOP_ROOT } from "@/lib/shop/shop.routes";
import "./carbon-auth.css";

export default function AuthBar() {
  const t = useTranslations("auth");
  return (
    <header className="cb-cloth cb-auth__bar">
      <Link href={homePath()} className="cb-auth__brand" aria-label={t("backToHome")}>
        <WiMallMark className="nav-logo-plate h-8 w-8" />
        <span>{BRAND.name}</span>
      </Link>
      <nav className="cb-auth__nav" aria-label={BRAND.name}>
        {!IS_NATIVE_BUILD && (
          <Link href="/" className="cb-auth__navlink">
            <House aria-hidden="true" />
            {t("navHome")}
          </Link>
        )}
        <Link href={SHOP_ROOT} className="cb-auth__navlink">
          <Store aria-hidden="true" />
          {t("navMarket")}
        </Link>
      </nav>
      <div className="cb-auth__controls">
        <AuthPageControls />
      </div>
    </header>
  );
}
