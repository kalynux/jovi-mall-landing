/**
 * A returning customer's price: the unit price they paid last time, put on the
 * basket line by the server. Contract: `api-doc/customer/cart.md`
 * § Returning-customer price.
 *
 * ⚠ **Nothing here works a price out.** `price` on the line is already the right
 * number, and the line carries no listed price, so there is no saving to show.
 * No catalogue endpoint knows this price either: it is only ever read off a
 * signed-in basket, never predicted before an add.
 *
 * Pure on purpose — no JSX, no `ApiError` import — so `npm test` can load it.
 */
import type { CartPriceSource, RepeatOf, ServerCartItem } from "./customer.types";

/**
 * Where a server line's price came from.
 *
 * Anything this build does not know reads as `listed`, and so does an API from
 * before the field: no label is the safe answer to both.
 */
export function priceSourceOf(item: Pick<ServerCartItem, "priceSource">): CartPriceSource {
  return item.priceSource === "repeat" || item.priceSource === "negotiated" ? item.priceSource : "listed";
}

/** The line for this variant, if it is at the customer's price from last time. */
export function repeatLineOf<T extends { variantId: string; priceSource?: string }>(
  lines: readonly T[],
  variantId: string | undefined,
): T | undefined {
  return lines.find((line) => line.variantId === variantId && line.priceSource === "repeat");
}

/** The earlier order, when there is enough of it to name. Half of it is not worth a line. */
export function repeatOrigin(repeatOf: RepeatOf | undefined): { orderNumber: string; orderedAt: Date } | null {
  if (!repeatOf?.orderNumber || !repeatOf.orderedAt) return null;
  const orderedAt = new Date(repeatOf.orderedAt);
  return Number.isNaN(orderedAt.getTime()) ? null : { orderNumber: repeatOf.orderNumber, orderedAt };
}

export interface RepeatPriceRefusal {
  variantId: string | null;
  /** What the item costs now. For showing — never for arithmetic. */
  currentPrice: number | null;
}

/**
 * A checkout refused because the price from last time stopped applying, or
 * `null` for any other error. Nothing was ordered, and the server has already
 * re-priced the basket: re-read it, re-quote, and let the shopper tap again.
 */
export function repeatRefusalFromError(error: unknown): RepeatPriceRefusal | null {
  if (!error || typeof error !== "object") return null;
  const { code, details } = error as { code?: unknown; details?: unknown };
  if (code !== "REPEAT_PRICE_NO_LONGER_AVAILABLE") return null;
  const { variantId, currentPrice } = (details ?? {}) as { variantId?: unknown; currentPrice?: unknown };
  return {
    variantId: typeof variantId === "string" ? variantId : null,
    currentPrice: typeof currentPrice === "number" ? currentPrice : null,
  };
}
