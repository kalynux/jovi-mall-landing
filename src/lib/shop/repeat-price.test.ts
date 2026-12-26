/**
 * The returning-customer price, against `api-doc/customer/cart.md`
 * § Returning-customer price.
 *
 * Run with `npm test`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { priceSourceOf, repeatLineOf, repeatOrigin, repeatRefusalFromError } from "./repeat-price";

const VARIANT = "507f1f77bcf86cd799439077";

test("the price source is the server's word, and anything unknown is listed", () => {
  assert.equal(priceSourceOf({ priceSource: "repeat" }), "repeat");
  assert.equal(priceSourceOf({ priceSource: "negotiated" }), "negotiated");
  assert.equal(priceSourceOf({ priceSource: "listed" }), "listed");
  assert.equal(priceSourceOf({ priceSource: "loyalty" as never }), "listed");
  // An API that predates the field.
  assert.equal(priceSourceOf({}), "listed");
});

test("only a repeat line of that variant is found", () => {
  const lines = [
    { variantId: "other", priceSource: "repeat" },
    { variantId: VARIANT, priceSource: "listed" },
  ];
  assert.equal(repeatLineOf(lines, VARIANT), undefined);
  assert.equal(repeatLineOf(lines, undefined), undefined);
  assert.equal(repeatLineOf(lines, "other"), lines[0]);
  // A signed-out line carries no source at all.
  assert.equal(repeatLineOf([{ variantId: VARIANT }], VARIANT), undefined);
});

test("the earlier order is named only when both halves are there", () => {
  const orderedAt = "2026-12-24T12:42:10.000Z";
  assert.deepEqual(repeatOrigin({ orderNumber: "ORD-2026-000039", orderedAt }), {
    orderNumber: "ORD-2026-000039",
    orderedAt: new Date(orderedAt),
  });
  assert.equal(repeatOrigin({ orderNumber: null, orderedAt }), null);
  assert.equal(repeatOrigin({ orderNumber: "ORD-2026-000039", orderedAt: null }), null);
  assert.equal(repeatOrigin({ orderNumber: "ORD-2026-000039", orderedAt: "soon" }), null);
  assert.equal(repeatOrigin(undefined), null);
});

test("the checkout refusal carries the variant and today's price, and no other error does", () => {
  assert.deepEqual(
    repeatRefusalFromError({
      code: "REPEAT_PRICE_NO_LONGER_AVAILABLE",
      details: { variantId: VARIANT, previousPrice: 70000, currentPrice: 78000 },
    }),
    { variantId: VARIANT, currentPrice: 78000 },
  );
  assert.deepEqual(repeatRefusalFromError({ code: "REPEAT_PRICE_NO_LONGER_AVAILABLE" }), {
    variantId: null,
    currentPrice: null,
  });
  assert.equal(repeatRefusalFromError({ code: "NEGOTIATION_LOCK_EXPIRED" }), null);
  assert.equal(repeatRefusalFromError(new Error("Failed to fetch")), null);
  assert.equal(repeatRefusalFromError(null), null);
});
