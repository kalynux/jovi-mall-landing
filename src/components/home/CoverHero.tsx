"use client";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import ChatPill from "@/components/ui/ChatPill";
import { buildTelegramUrl, buildWhatsAppUrl } from "@/lib/constants";
import ReceiptBook from "./ReceiptBook";

/**
 * The cover. Headline at billboard scale on the emerald cloth, the two doors
 * the page has always offered (Get Started → the role picker, and the bot on
 * WhatsApp or Telegram, no account needed), and the receipt book writing an
 * order out of a chat.
 *
 * The entrance is CSS-only (`cb-rise`, fired once on load): the cover is the
 * LCP, so nothing here waits on hydration to become visible.
 */
export default function CoverHero({ onGetStarted }: { onGetStarted: () => void }) {
  const t = useTranslations("hero");
  const home = useTranslations("home.hero");

  // The highlight goes on the headline's last word. Arabic folds that word into
  // `title2` and leaves `title3` as the full stop alone, so it moves back one.
  const t2 = t("title2");
  const t3 = t("title3");
  const lastIsWord = t3.replace(/[.\s。]/g, "").length > 0;

  return (
    <section id="hero" className="cb-cloth cb-hero" aria-labelledby="hero-headline">
      <div className="cb-wrap cb-hero__grid" data-play="true">
        <div>
          <h1 id="hero-headline" className="cb-display cb-hero__title">
            <span className="cb-rise" style={{ ["--i" as string]: 0 }}>{t("title1")}</span>
            <span className="cb-rise" style={{ ["--i" as string]: 1 }}>
              {lastIsWord ? t2 : <><em className="cb-hl">{t2}</em>{t3.trim()}</>}
            </span>
            {/* A lone full stop stays on the word's line instead of taking its own. */}
            {lastIsWord && (
              <span className="cb-rise" style={{ ["--i" as string]: 2 }}>
                <em className="cb-hl">{t3}</em>
              </span>
            )}
          </h1>

          <p className="cb-hero__sub cb-rise" style={{ ["--i" as string]: 3 }}>
            {home("subtitle")}
          </p>

          {/* `cta-row`: full-width stacked below sm, a row above. */}
          <div className="cta-row cb-hero__actions cb-rise" style={{ ["--i" as string]: 4 }}>
            <button type="button" onClick={onGetStarted} className="cb-btn cb-btn--paper">
              {t("ctaPrimary")}
              <ArrowRight className="cb-arrow h-5 w-5" aria-hidden="true" />
            </button>
            <ChatPill
              className="cb-chatpill"
              channels={[
                {
                  app: "whatsapp",
                  href: buildWhatsAppUrl(t("ctaWhatsappPrefill")),
                  label: t("ctaWhatsappShort"),
                  ariaLabel: t("ctaWhatsapp"),
                },
                {
                  app: "telegram",
                  href: buildTelegramUrl(),
                  label: t("ctaTelegramShort"),
                  ariaLabel: t("ctaTelegram"),
                },
              ]}
            />
          </div>
        </div>

        <div className="cb-rise" style={{ ["--i" as string]: 3 }}>
          <ReceiptBook />
        </div>
      </div>
    </section>
  );
}
