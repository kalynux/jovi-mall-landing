"use client";
/**
 * ChatGuide: the parts every "go and message the bot" explanation is drawn
 * from, so they all look and behave alike (owner rule, 2026-12-23: guide the
 * user, don't tell them).
 *
 * A guide is a numbered column of tiny replicas of what the person will
 * actually see: the message they send, the bot's reply, the field or page it
 * leads to. Each line carries one handwritten note of two or three words. The
 * picture explains; the notes only point. Every guide also carries a full
 * sentence for screen readers, which cannot see the picture.
 *
 * Used by BotCodeGuide (sign-in code) and the forgot-password chat step.
 * Styles: chat-guide.css, imported here so any page showing a guide loads
 * them. They need a `.cb` ancestor, which
 * the auth pages have and a portalled dialog gets from `cb cb-modal`.
 */
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, ExternalLink, Link2, MessageCircle, Phone, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import "./chat-guide.css";

/**
 * Best effort: a refused or missing clipboard is not an error the user needs
 * to hear about, because the command is also printed in the bubble they can
 * read and type.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** The numbered column, with its screen-reader sentence. */
export function GuideSteps({ srSummary, children }: { srSummary: ReactNode; children: ReactNode }) {
  return (
    <>
      <p className="sr-only">{srSummary}</p>
      <ol className="cb-guide__steps">{children}</ol>
    </>
  );
}

/** One numbered line of the picture. */
export function GuideStep({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="cb-guide__step">
      <span className="cb-guide__n" aria-hidden="true">
        {n}
      </span>
      {children}
    </li>
  );
}

/** A picture and the note beside it. */
export function GuideRow({
  note,
  children,
  decorative = true,
}: {
  note: ReactNode;
  children: ReactNode;
  /** False when the picture holds a real control (the copy bubble). */
  decorative?: boolean;
}) {
  return (
    <div className="cb-guide__row" aria-hidden={decorative || undefined}>
      {children}
      <span className="cb-guide__note cb-pen" aria-live={decorative ? undefined : "polite"}>
        {note}
      </span>
    </div>
  );
}

/**
 * Your message, as you will send it: mint, at the end edge, tapping it copies
 * the command. `from` draws the number it must be sent from above the bubble,
 * the way a chat heads a message, for flows where the sender is the proof.
 */
export function CommandRow({
  command,
  from,
  note,
}: {
  command: string;
  from?: string;
  /** Replaces "send this" (e.g. "send from this number"). */
  note?: ReactNode;
}) {
  const t = useTranslations("auth");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (await copyText(command)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="cb-guide__row">
      {/* The sender gets the whole line: a phone number never wraps, and at
          320px it is wider than the bubble's column (it drew over the step
          number when it was squeezed in there). */}
      {from && (
        <span className="cb-guide__from">
          <Phone className="cb-guide__icon" aria-hidden="true" />
          <bdi dir="ltr">{from}</bdi>
        </span>
      )}
      <span className="cb-guide__sent">
        <button
          type="button"
          onClick={copy}
          className="cb-guide__bubble cb-guide__bubble--out"
          aria-label={`${t("customerGuideCopy")} ${command}`}
        >
          <code className="cb-guide__cmd">{command}</code>
          {copied ? (
            <Check className="cb-guide__tick" aria-hidden="true" />
          ) : (
            <Copy className="cb-guide__copy" aria-hidden="true" />
          )}
        </button>
      </span>
      <span className="cb-guide__note cb-pen" aria-live="polite">
        {copied ? t("customerGuideCopied") : (note ?? t("customerGuideSend"))}
      </span>
    </div>
  );
}

/** The link line of a bot reply. Drawn, never followed. */
export function ReplyLink({ href, position = "only" }: { href: string; position?: "top" | "only" }) {
  return (
    <span
      className={cn(
        "cb-guide__bubble cb-guide__bubble--in",
        position === "top" ? "cb-guide__bubble--top" : "cb-guide__bubble--solo"
      )}
    >
      <Link2 className="cb-guide__icon" />
      <span className="cb-guide__url">{href}</span>
    </span>
  );
}

/** A field as this site draws one, with the submit beside it. */
export function FieldMock({ children, action }: { children: ReactNode; action: ReactNode }) {
  return (
    <span className="cb-guide__field">
      {children}
      <span className="cb-guide__go">{action}</span>
    </span>
  );
}

/**
 * The two ways to carry the guide out. WhatsApp arrives with the command
 * typed; Telegram cannot pre-fill, so leaving for it copies the command.
 */
export function GuideActions({
  command,
  waUrl,
  telegramUrl,
  waLabel,
  tgLabel,
  tgNote,
  onLeave,
}: {
  command: string;
  waUrl: string;
  telegramUrl: string | null;
  waLabel: string;
  tgLabel: string;
  /** One short line under the buttons, for what only Telegram may ask. */
  tgNote?: ReactNode;
  onLeave?: (channel: "whatsapp" | "telegram") => void;
}) {
  return (
    <>
      <div className="cb-guide__actions">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onLeave?.("whatsapp")}
          className="cb-btn cb-btn--ink cb-guide__btn"
        >
          <MessageCircle className="h-4 w-4 flex-none" aria-hidden="true" />
          {waLabel}
          <ExternalLink className="h-3 w-3 flex-none opacity-70" aria-hidden="true" />
        </a>

        {telegramUrl && (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              // Telegram opens on an empty compose box; with the command on
              // the clipboard, "send this" is a long-press and Paste.
              void copyText(command);
              onLeave?.("telegram");
            }}
            className="cb-btn cb-btn--line cb-guide__btn"
          >
            <Send className="h-4 w-4 flex-none" aria-hidden="true" />
            {tgLabel}
            <ExternalLink className="h-3 w-3 flex-none opacity-70" aria-hidden="true" />
          </a>
        )}
      </div>
      {telegramUrl && tgNote && <p className="cb-guide__aside">{tgNote}</p>}
    </>
  );
}
