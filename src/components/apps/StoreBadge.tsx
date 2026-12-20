/**
 * The black store badge: Google Play or the App Store, two lines of text
 * ("DISPONIBLE SUR / Google Play"), our own drawing of each mark.
 *
 * The one look for a LIVE store link anywhere on the landing (the /apps cards,
 * the agent pop-up). It leads whenever an app has a store listing: see the
 * stores-first rule on `hasStoreListing` in src/lib/apps/apps.ts. An unlisted
 * store is never a badge; it stays a greyed "coming soon" placeholder.
 *
 * Hook-free apart from next-intl, so it renders on the server and the client.
 */
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { AppleGlyph, PlayColorGlyph } from "@/components/apps/AppGlyphs";

interface StoreBadgeProps {
  store: "playStore" | "appStore";
  href: string;
  /** Screen-reader name, e.g. "Get Wi-Agent on Google Play". */
  ariaLabel: string;
  /** `block` fills its container (the pop-up); `inline` sizes to content (/apps). */
  layout?: "inline" | "block";
  className?: string;
}

export default function StoreBadge({ store, href, ariaLabel, layout = "inline", className }: StoreBadgeProps) {
  const t = useTranslations("apps");
  const play = store === "playStore";

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "min-h-12 items-center gap-2.5 rounded-xl border border-black bg-black py-1.5 text-white transition-colors duration-200 hover:border-neutral-800 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]",
        layout === "block" ? "flex w-full justify-center px-5" : "inline-flex ps-3.5 pe-4",
        className
      )}
    >
      {play ? <PlayColorGlyph className="h-6 w-6 shrink-0" /> : <AppleGlyph className="h-6 w-6 shrink-0" />}
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[10px] font-semibold opacity-85">
          {play ? t("playBadgeTop") : t("appStoreBadgeTop")}
        </span>
        <span className="font-display text-base font-semibold">
          {play ? t("playStore") : t("appStoreBadgeName")}
        </span>
      </span>
    </a>
  );
}
