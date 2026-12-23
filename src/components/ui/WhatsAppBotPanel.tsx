"use client";
/**
 * WhatsAppBotPanel: the customer hand-off in the Get Started picker.
 *
 * Drawn, not written (owner rule, 2026-12-23: guide the user, don't tell
 * them). Shopping on Wi-Mall *is* a WhatsApp chat, so the panel shows the
 * chat they are about to have, three lines of it:
 *
 *   1  [Hi Wi-Mall! I'd like to start shopping.]   "just send it"
 *   2  [Black sneakers, size 42]                    "ask for anything"
 *   3  [🛍 Here are a few options. Tap one…]        "order in the chat"
 *
 * The first line is the real greeting the button pre-fills (`previewUserMsg`
 * in the wa.me link), so what they see here is what they will find typed.
 *
 * It replaces a pre-Carbon-Book mock: a teal WhatsApp header with a "J"
 * avatar (from the old Jovi-Mall name), a gradient pill with a green glow,
 * and no sense of what comes after the button. The button is now the book's
 * cloth ink, like every other action in the picker; WhatsApp green is never
 * a brand accent here (DESIGN.md).
 *
 * Built from ChatGuide's parts; the `.cb` ancestor is the modal panel's own
 * `cb cb-modal`.
 */
import { ExternalLink, MessageCircle, ShieldCheck, ShoppingBag } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { buildWhatsAppUrl } from "@/lib/constants";
import { GuideRow, GuideStep, GuideSteps } from "@/components/auth/ChatGuide";

export default function WhatsAppBotPanel() {
  const t = useTranslations("customer.whatsapp");
  const openRef = useRef<HTMLAnchorElement | null>(null);
  const greeting = t("previewUserMsg");
  const waUrl = buildWhatsAppUrl(greeting);

  // Land focus on the action, not on the close button: the panel exists to be
  // acted on, and this puts the button one Enter away.
  useEffect(() => {
    openRef.current?.focus();
  }, []);

  return (
    <div className="cb-guide">
      <GuideSteps srSummary={t("guideSr")}>
        <GuideStep n={1}>
          <GuideRow note={t("guideSend")}>
            <span className="cb-guide__sent">
              <span className="cb-guide__bubble cb-guide__bubble--out cb-guide__bubble--said">
                {greeting}
              </span>
            </span>
          </GuideRow>
        </GuideStep>

        <GuideStep n={2}>
          <GuideRow note={t("guideAsk")}>
            <span className="cb-guide__sent">
              <span className="cb-guide__bubble cb-guide__bubble--out cb-guide__bubble--said">
                {t("guideAskExample")}
              </span>
            </span>
          </GuideRow>
        </GuideStep>

        <GuideStep n={3}>
          <GuideRow note={t("guideOrder")}>
            <span className="cb-guide__bubble cb-guide__bubble--in cb-guide__bubble--solo cb-guide__bubble--said">
              <ShoppingBag className="cb-guide__icon cb-guide__icon--bag" />
              <span>{t("guideReplyExample")}</span>
            </span>
          </GuideRow>
        </GuideStep>
      </GuideSteps>

      <div className="cb-guide__actions">
        <a
          ref={openRef}
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cb-btn cb-btn--ink cb-guide__btn"
        >
          <MessageCircle className="h-4 w-4 flex-none" aria-hidden="true" />
          {t("openWhatsApp")}
          <ExternalLink className="h-3 w-3 flex-none opacity-70" aria-hidden="true" />
        </a>
      </div>
      <p className="cb-guide__aside cb-guide__aside--trust">
        <ShieldCheck className="cb-guide__icon" aria-hidden="true" />
        {t("trust")}
      </p>
    </div>
  );
}
