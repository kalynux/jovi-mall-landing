"use client";

import type { CSSProperties } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { isolateLtr } from "@/lib/bidi";
import { repeatOrigin } from "@/lib/shop/repeat-price";
import type { CartLine } from "@/lib/shop/shop.types";

/**
 * "Same price as last time", on a basket or order line the server priced that way.
 *
 * Draws nothing on any other line, so a price that stopped applying loses its
 * label on the next read with nothing said. It says what, never how: no rule
 * behind the price belongs on screen.
 */
export function RepeatPriceLabel({
  line,
  detail = false,
  style,
}: {
  line: Pick<CartLine, "priceSource" | "repeatOf">;
  /** Also name the earlier order, when the server names all of it. */
  detail?: boolean;
  style?: CSSProperties;
}) {
  const t = useTranslations("shop.repeatPrice");
  const format = useFormatter();
  if (line.priceSource !== "repeat") return null;

  const origin = detail ? repeatOrigin(line.repeatOf) : null;

  return (
    <div style={{ fontSize: 11, lineHeight: 1.4, ...style }}>
      <div style={{ fontWeight: 600, color: "var(--success)" }}>{t("badge")}</div>
      {origin && (
        <div style={{ color: "var(--text-muted)", overflowWrap: "anywhere" }}>
          {t("from", {
            orderNumber: isolateLtr(origin.orderNumber),
            date: format.dateTime(origin.orderedAt, { day: "numeric", month: "short", year: "numeric" }),
          })}
        </div>
      )}
    </div>
  );
}
