"use client";
/**
 * BotCodeGuide: the "Get code" dialog's body, drawn rather than written.
 *
 * The owner's brief (2026-12-23): someone should understand this popup at a
 * glance, without reading it. So the whole round trip is shown as the thing it
 * is, a tiny chat:
 *
 *   1  your message      [/login]            "send this"
 *   2  the bot's reply   [🔗 wi-mall.com/…]   "tap the link"
 *                        [4B2K91QN]          "or copy the code"
 *   3  this page         [4B2K91QN | →]      "paste it here"
 *
 * The reply mirrors the bot's real message (jovi-mall
 * bot-surface/domain/bot-signin-message.ts): the one-tap link first, the code
 * under it. The code shown is the field's own placeholder, so the example in
 * the picture and the example in the field are the same string.
 *
 * Built from ChatGuide's parts, as every bot guide is.
 */
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import {
  CommandRow,
  FieldMock,
  GuideActions,
  GuideStep,
  GuideSteps,
  ReplyLink,
} from "./ChatGuide";

/** What the reply's link looks like; never followed, only drawn. */
const EXAMPLE_LINK = "wi-mall.com/login/magic?t=…";

interface BotCodeGuideProps {
  /** The command to send, e.g. `/login`. Never localised. */
  command: string;
  /** The example code drawn in the reply and the field. */
  exampleCode: string;
  /** Sentence for assistive tech: what the picture says. */
  srSummary: ReactNode;
  waUrl: string;
  telegramUrl: string | null;
  /** Called when they leave for a bot, with the channel they picked. */
  onLeave: (channel: "whatsapp" | "telegram") => void;
}

export default function BotCodeGuide({
  command,
  exampleCode,
  srSummary,
  waUrl,
  telegramUrl,
  onLeave,
}: BotCodeGuideProps) {
  const t = useTranslations("auth");

  return (
    <div className="cb-guide">
      <GuideSteps srSummary={srSummary}>
        <GuideStep n={1}>
          <CommandRow command={command} />
        </GuideStep>

        {/* The bot's reply: link over code, as the real message is. */}
        <GuideStep n={2}>
          <div className="cb-guide__reply" aria-hidden="true">
            <ReplyLink href={EXAMPLE_LINK} position="top" />
            <span className="cb-guide__note cb-pen">{t("customerGuideTapLink")}</span>
            <span className="cb-guide__bubble cb-guide__bubble--in cb-guide__bubble--bottom">
              <span className="cb-guide__code">{exampleCode}</span>
            </span>
            <span className="cb-guide__note cb-pen">{t("customerGuideCopyCode")}</span>
          </div>
        </GuideStep>

        {/* Back here: the same code in a field like the real one. */}
        <GuideStep n={3}>
          <div className="cb-guide__row" aria-hidden="true">
            <FieldMock action={<ArrowRight className="cb-guide__icon rtl:-scale-x-100" />}>
              <span className="cb-guide__code">{exampleCode}</span>
            </FieldMock>
            <span className="cb-guide__note cb-pen">{t("customerGuidePaste")}</span>
          </div>
        </GuideStep>
      </GuideSteps>

      <GuideActions
        command={command}
        waUrl={waUrl}
        telegramUrl={telegramUrl}
        waLabel={t("customerSignInWaCta")}
        tgLabel={t("customerSignInTgCta")}
        onLeave={onLeave}
      />
    </div>
  );
}
