/**
 * Typed union of every error code defined by the backend.
 *
 * Source of truth: the backend's frozen ERROR_CODES registry
 * (`jovi-mall/src/core/error-codes.ts`), as documented in api-doc/errors/README.md.
 *
 * This union mirrors the codes documented in api-doc — **not** the registry in
 * full. The backend registry stood at **663** codes on 2026-09-14 (it has read
 * 541 → 621 → 623 → 625 → 640 → 663 across editions of the sync programme, so
 * treat any number written down here as stale and re-measure:
 * `grep -cE "^\s+[A-Z0-9_]+:\s*'" api-doc/error-codes.ts`). The ones absent
 * here are on surfaces this app never calls — the bot surface, the vendor and
 * agency dashboards, the admin internal API.
 *
 * When the backend adds a new code:
 *   1. It appears in the backend registry / api-doc
 *   2. Add it here to this union
 *   3. TypeScript will surface any mapping gaps at compile time
 *
 * Usage: use BackendErrorCode wherever an error code string is expected —
 * never raw `string` literals in mapping or translation logic.
 *
 * NOTE: Not every code below has a dedicated i18n key. `translateCode()` falls
 * back to the backend's `error.message` for any code without a translation, so
 * this union stays complete (for type-safety / autocompletion) even where the
 * localisation catalogue only covers the auth surface used by the landing app.
 */
export type BackendErrorCode =
    // ─── Auth ──────────────────────────────────────────────────────────────────
    | "AUTH_INVALID_CREDENTIALS"
    | "AUTH_TOKEN_EXPIRED"
    | "AUTH_TOKEN_INVALID"
    | "AUTH_MISSING_TOKEN"
    | "AUTH_ROLE_NOT_FOUND"
    | "AUTH_ROLE_ALREADY_EXISTS"
    | "AUTH_ROLE_REQUIRED"
    | "AUTH_ACCOUNT_NOT_FOUND"
    | "AUTH_PHONE_TAKEN"
    | "AUTH_EMAIL_TAKEN"
    | "AUTH_EMAIL_ALREADY_VERIFIED"
    | "AUTH_EMAIL_MISSING"
    | "AUTH_VERIFY_TOKEN_INVALID"
    | "AUTH_PROFILE_NOT_FOUND"
    | "AUTH_UNSUPPORTED_ROLE"
    | "AUTH_REFRESH_TOKEN_INVALID"
    | "AUTH_SESSION_EXPIRED"
    | "AUTH_USER_NOT_FOUND"
    | "AUTH_ROLE_PROFILE_NOT_FOUND"
    | "AUTH_FORBIDDEN"
    | "AUTH_OAUTH_STATE_INVALID"
    | "AUTH_OAUTH_STATE_EXPIRED"
    /**
     * 401. **Terminal — do not retry and do not refresh.** Changing the account
     * password stamps a per-account instant, and both credential paths refuse
     * any token whose `iat` predates it, so the refresh cookie is refused by
     * the same rule (api-doc/auth/README.md § "Revocation — `iat` is
     * load-bearing"). Clear local state and send the user to sign-in.
     */
    | "AUTH_PASSWORD_CHANGED"
    /**
     * 400. The password-reset token is unknown, already used or expired.
     *
     * Distinct from `AUTH_VERIFY_TOKEN_INVALID`, which is the *email* verification
     * link. Both are single-use; only this one ends at a form the user can retry
     * from, so it must send them back to request a fresh link rather than to
     * sign-in.
     */
    | "AUTH_RESET_TOKEN_INVALID"
    /**
     * 403. `User.status` is not `active`. Raised **after** the password check,
     * so it is never an oracle for which accounts exist.
     */
    | "AUTH_ACCOUNT_SUSPENDED"
    /**
     * 403. The vendor *profile* is inactive — a different axis from the account
     * above, and its own code because the remedy differs.
     */
    | "AUTH_VENDOR_SUSPENDED"
    /**
     * 401. **The one 401 on this API that no credential the client holds can
     * fix.** Every token carries `auth_time`, the second the account holder last
     * proved a credential; it is copied unchanged through every refresh and
     * every `auth-me`, so once the sign-in passes 90 days a refresh mints a
     * token that fails the same check. Route to sign-in and never retry — a
     * client that retries loops until it is killed
     * (api-doc/auth/README.md § "The 90-day absolute cap").
     */
    | "AUTH_SESSION_CAP_REACHED"
    /**
     * 403. The account was **closed by its owner** — checked before suspension
     * and with its own code, because a 30-day refresh cookie otherwise outlives
     * a closure by a month.
     *
     * **Terminal. There is no path back**, so sign out and do not offer a retry.
     * Status alone does not separate terminal from retryable on the refresh
     * path: both 403s there are terminal and four of the five 401s are not.
     */
    | "AUTH_ACCOUNT_CLOSED"
    /**
     * 403. The ROLE this session is signed in as was closed (ADR-A10,
     * api-doc/me/role-closure.md) — the role-level twin of `AUTH_ACCOUNT_CLOSED`.
     * The account may still hold other roles. Terminal for this session:
     * `lib/api/client.ts` signs out on it globally and never retries.
     */
    | "AUTH_ROLE_CLOSED"
    // ─── Workspaces (team accounts, api-doc/auth/workspaces.md § Errors) ───────
    /**
     * 403. Nothing this person can enter: `details.hint` says why —
     * `suspended` (their staff seat), `business_unavailable` (the business
     * owner's account is suspended, O-26), `no_workspace`, or `other_app`
     * (never on this site, which lists every workspace).
     */
    | "AUTH_WORKSPACE_UNAVAILABLE"
    /** 401. The `choose_workspace` ticket is unknown, spent or past its 5 minutes — sign in again. */
    | "AUTH_WORKSPACE_TICKET_INVALID"
    /** 401. The handoff code is unknown, spent or past its 60 seconds — sign in again. */
    | "AUTH_HANDOFF_CODE_INVALID"
    // ─── Passwordless customer sign-in (api-doc/auth/magic-login.md) ───────────
    /** 401. The magic link is unknown, malformed, or already spent. */
    | "MAGIC_LINK_INVALID"
    /** 401. The magic link was real and is past its 10 minutes. */
    | "MAGIC_LINK_EXPIRED"
    /**
     * 401, and **deliberately undifferentiated**: a wrong code, an unknown
     * identifier, an already-spent code and a code belonging to another account
     * all answer with this one. Anything finer would turn the endpoint into a
     * registration oracle — post a phone number with a junk code and learn from
     * the error whether that person shops here. So the copy must never say "no
     * account with that number".
     */
    | "MAGIC_CODE_INVALID"
    /**
     * 401. Only reachable *after* the code has been matched to the account the
     * identifier names, so unlike the code above it confirms nothing to a
     * guesser and can safely read as expiry.
     */
    | "MAGIC_CODE_EXPIRED"
    /** 429. More than 5 attempts in 10 minutes against one identifier. */
    | "MAGIC_ATTEMPTS_EXCEEDED"
    /**
     * 400. A Telegram sender shared somebody else's contact card. Only a contact
     * whose Telegram `user_id` is the sender's own is accepted — without that
     * check, forwarding a victim's contact would be a one-message takeover.
     */
    | "MAGIC_CONTACT_UNVERIFIED"
    // ─── Messaging connections (api-doc/connections/README.md) ─────────────────
    /**
     * 400. Wrong, malformed, or already used — one code for all three, so a
     * response cannot confirm whether a guessed code was ever real.
     */
    | "CONNECTION_CODE_INVALID"
    /**
     * 400. The code was real and is past its 10 minutes. **Genuinely different
     * from INVALID and should read differently** — expiry is the common failure
     * and "send the command again" is the fix, while INVALID means check what
     * you typed.
     */
    | "CONNECTION_CODE_EXPIRED"
    /** 429. More than 5 redeem attempts in 10 minutes, per account. */
    | "CONNECTION_CODE_ATTEMPTS_EXCEEDED"
    /**
     * 409. That messaging identity belongs to a different platform account.
     * Ownership is never transferred silently. The error says nothing about the
     * other account on purpose — do not present it as "this number belongs to X".
     */
    | "MESSAGING_IDENTITY_ALREADY_LINKED"
    /** 404. Nothing connected on that channel. */
    | "MESSAGING_CONNECTION_NOT_FOUND"
    // ─── Payment ───────────────────────────────────────────────────────────────
    | "PAYMENT_ORDER_NOT_FOUND"
    | "PAYMENT_ORDER_ALREADY_PAID"
    | "PAYMENT_INVALID_ORDER_STATUS"
    | "PAYMENT_GATEWAY_NOT_SUPPORTED"
    | "PAYMENT_INITIATION_FAILED"
    | "PAYMENT_VERIFICATION_FAILED"
    | "PAYMENT_BOOKING_NOT_FOUND"
    | "PAYMENT_BOOKING_CANCELLED"
    | "PAYMENT_BOOKING_NO_PAYMENT_REQUIRED"
    | "PAYMENT_BOOKING_ALREADY_PAID"
    | "PAYMENT_BOOKING_IN_PROGRESS"
    | "PAYMENT_TRANSACTION_NOT_FOUND"
    | "PAYMENT_WEBHOOK_INVALID_PAYLOAD"
    | "PAYMENT_MISSING_BOOKING_ID"
    | "PAYMENT_GATEWAY_NOT_IMPLEMENTED"
    | "PAYMENT_CARD_DECLINED"
    | "PAYMENT_CART_NOT_FOUND"
    | "PAYMENT_CART_NO_PAYABLE_ORDERS"
    | "PAYMENT_CART_MIXED_CURRENCY"
    | "PAYMENT_REFERENCE_REQUIRED"
    | "PAYMENT_ORDER_IS_COD"
    | "PARTIAL_PAYMENT_NOT_AVAILABLE"
    | "PARTIAL_PAYMENT_AMOUNT_REQUIRED"
    | "PARTIAL_PAYMENT_AMOUNT_OUT_OF_RANGE"
    | "PARTIAL_PAYMENT_NOT_APPLICABLE"
    | "PAYMENT_OPERATOR_UNDETERMINED"
    | "PAYMENT_CURRENCY_NOT_SUPPORTED"
    // ─── Provider routing (api-doc/payments/routing.md, 2026-09-30) ────────────
    /** 400. No `provider`, and none could be derived. A current build never sees it. */
    | "PAYMENT_PROVIDER_REQUIRED"
    /** 422. `details: { provider, offered }` — `offered` is the fresh provider list. */
    | "PAYMENT_PROVIDER_UNAVAILABLE"
    /** 422. `details: { provider, detected, spent: false }` — the number is on `detected`. */
    | "PAYMENT_PROVIDER_PHONE_MISMATCH"
    | "PAYMENT_AMOUNT_OUT_OF_RANGE"
    // ─── The one-time code step (`POST /payments/:transactionId/authorize`) ────
    /** 422. Wrong code. `details.attemptsRemaining` says how many are left. */
    | "PAYMENT_OTP_INVALID"
    /** 422. Too many wrong codes — the transaction is now `FAILED`. */
    | "PAYMENT_OTP_ATTEMPTS_EXCEEDED"
    /** 422. No code step on this transaction, or it is no longer pending. */
    | "PAYMENT_OTP_NOT_REQUIRED"
    // ─── The hosted card page (api-doc/payments/README.md § GAP-008) ───────────
    /**
     * 404. The pay link is malformed, unknown, **or superseded by a newer mint**
     * — one code for all three, deliberately, because any difference is an
     * oracle telling an anonymous caller whether their guess had the right
     * shape.
     *
     * An **expired** link is NOT this code: it resolves normally with
     * `state: "expired"`, so the page can offer a fresh one rather than claim
     * the payment does not exist.
     */
    | "PAYMENT_LINK_NOT_FOUND"
    /** 422. A hosted page was asked for on a gateway that completes on the handset. */
    | "PAYMENT_LINK_NOT_APPLICABLE"
    /** 422. A link was asked for on a transaction already settled, failed or cancelled. */
    | "PAYMENT_LINK_NOT_PAYABLE"
    | "STRIPE_WEBHOOK_SIGNATURE_INVALID"
    // ─── Refund ────────────────────────────────────────────────────────────────
    | "REFUND_NOT_ELIGIBLE"
    | "REFUND_WINDOW_EXPIRED"
    | "REFUND_POLICY_DISABLED"
    | "REFUND_AMOUNT_EXCEEDS_MAX"
    | "REFUND_ALREADY_FULLY_REFUNDED"
    | "REFUND_PAYMENT_NOT_FOUND"
    | "REFUND_ORDER_NOT_PAID"
    | "REFUND_GATEWAY_FAILED"
    | "REFUND_GATEWAY_NOT_SUPPORTED"
    // ─── Ticket ────────────────────────────────────────────────────────────────
    | "TICKET_NOT_FOUND"
    | "TICKET_UPDATE_FAILED"
    | "TICKET_ASSIGN_FAILED"
    | "TICKET_PRIORITY_UPDATE_FAILED"
    | "TICKET_CLOSE_FAILED"
    | "TICKET_REOPEN_FAILED"
    | "TICKET_GENERAL_UPDATE_FAILED"
    | "TICKET_ACCESS_DENIED"
    | "TICKET_FOLLOWER_LIMIT_EXCEEDED"
    | "TICKET_ATTACHMENT_LIMIT_EXCEEDED"
    | "TICKET_ATTACHMENT_MISSING"
    | "TICKET_PRIORITY_LOCKED"
    | "TICKET_INVALID_STATUS_TRANSITION"
    | "TICKET_CLOSED"
    | "TICKET_WAITING_TARGET_NOT_PARTICIPANT"
    | "TICKET_CUSTOMER_PRIVATE_NOTE_FORBIDDEN"
    | "TICKET_REQUIRED_INFO_MISSING"
    | "TICKET_ENTITY_NOT_FOUND"
    // ─── Digital delivery ──────────────────────────────────────────────────────
    | "DIGITAL_INVALID_ENTITLEMENT_ID"
    | "DIGITAL_ENTITLEMENT_NOT_FOUND"
    | "DIGITAL_ENTITLEMENT_UNAUTHORIZED"
    | "DIGITAL_ENTITLEMENT_REVOKED"
    | "DIGITAL_ENTITLEMENT_EXPIRED"
    | "DIGITAL_ENTITLEMENT_ALREADY_REVOKED"
    | "DIGITAL_ENTITLEMENT_NOT_REVOKED"
    | "DIGITAL_DOWNLOAD_LIMIT_EXCEEDED"
    | "DIGITAL_TOKEN_INVALID"
    | "DIGITAL_ASSET_NOT_FOUND"
    | "DIGITAL_ASSET_ACCESS_DENIED"
    | "DIGITAL_ASSET_IN_USE"
    | "DIGITAL_ENTITLEMENT_CONFIG_MISSING"
    | "DIGITAL_ENTITLEMENT_CONFIG_INACTIVE"
    // ─── WhatsApp ──────────────────────────────────────────────────────────────
    // Account linking left this family entirely: `WHATSAPP_NOT_LINKED` and
    // `WHATSAPP_ROLE_NOT_SUPPORTED` came from `GET /webhooks/whatsapp/link/status`
    // and its unlink twin, both deleted. Connection state is the MESSAGING_* /
    // CONNECTION_* codes above now (api-doc/connections/README.md).
    | "WHATSAPP_LINK_FAILED"
    | "WHATSAPP_INVALID_PAYLOAD"
    | "WHATSAPP_POLICY_VIOLATION"
    | "WHATSAPP_PROVIDER_REJECTED"
    | "WHATSAPP_VALIDATION_ERROR"
    | "WHATSAPP_IDEMPOTENCY_REQUIRED"
    | "WHATSAPP_DUPLICATE_MESSAGE"
    | "WHATSAPP_UNSUPPORTED_MESSAGE_TYPE"
    // ─── Telegram ──────────────────────────────────────────────────────────────
    | "TELEGRAM_NOT_LINKED"
    | "TELEGRAM_LINK_FAILED"
    | "TELEGRAM_LINK_NOT_FOUND"
    // ─── Google / Integrations ─────────────────────────────────────────────────
    | "GOOGLE_MISSING_CLIENT_ID"
    | "GOOGLE_MISSING_CLIENT_SECRET"
    | "GOOGLE_MISSING_REDIRECT_URI"
    | "GOOGLE_PROFILE_FETCH_FAILED"
    | "GOOGLE_NO_ACCESS_TOKEN"
    | "GOOGLE_NO_REFRESH_TOKEN"
    | "GOOGLE_CALENDAR_NOT_CONNECTED"
    | "GOOGLE_EVENT_MISSING_ID"
    | "GOOGLE_EVENT_MISSING_DATETIME"
    | "GOOGLE_TOKEN_ENCRYPTION_KEY_MISSING"
    | "GOOGLE_TOKEN_INVALID_FORMAT"
    | "INTEGRATION_UNSUPPORTED_CALENDAR_PROVIDER"
    // ─── Database ──────────────────────────────────────────────────────────────
    | "DATABASE_UNAVAILABLE"
    | "DATABASE_CONNECTION_ERROR"
    | "DATABASE_UNIQUE_CONSTRAINT_VIOLATION"
    // ─── Order ─────────────────────────────────────────────────────────────────
    | "ORDER_NOT_FOUND"
    | "ORDER_PAYMENT_FAILED"
    | "ORDER_TERMINAL_STATE"
    | "ORDER_INVALID_TRANSITION"
    | "ORDER_PAYMENT_REQUIRED"
    | "ORDER_PAYMENT_FAILED_STATE"
    | "ORDER_DISPUTE_HOLD"
    | "ORDER_WRONG_TYPE"
    | "ORDER_DELIVERY_AGENCY_NOT_FOUND"
    | "ORDER_ITEM_NOT_FOUND"
    | "ORDER_ITEM_NOT_REASSIGNABLE"
    | "ORDER_ALREADY_CANCELLED"
    | "ORDER_NOT_CANCELLABLE"
    | "ORDER_CANCEL_REQUIRES_REFUND"
    | "ORDER_CART_EMPTY"
    | "ORDER_CART_INVALID"
    | "ORDER_PRODUCT_NOT_FOUND"
    | "ORDER_VENDOR_NOT_FOUND"
    | "ORDER_NO_DELIVERY_AGENCY"
    /**
     * 422. A physical checkout with no address the platform can route to.
     *
     * `details.reason` distinguishes two situations that need different UI:
     * `no_delivery_address` (prompt for one) and `selected_address_not_geocoded`
     * (they *did* choose one, but typed it by hand instead of picking it from
     * `GET /api/geo/search`, so it has no coordinates — reopen the picker on the
     * address they already chose).
     *
     * Deliberately **not** `ADDRESS_GEO_REQUIRED`, which exists at 400: that one
     * is a malformed payload, this is a business rule on a well-formed request.
     * Raised by checkout and by `POST /api/customer/cart/quote`, which is the
     * main reason to send `deliveryAddressId` to the quote — it catches this
     * before the pay button.
     */
    | "ORDER_DELIVERY_ADDRESS_REQUIRED"
    /**
     * 422 — one shop's items are too small to carry the delivery fee the vendor
     * pays (ADR-A07). Online is checked per shop, cash on delivery per agency.
     * `details`: `{ vendorId, scope, agencyId, subtotal, minimumSubtotal,
     * shortfall, maxDeliveryPercent, reason, currency }`. Predicted by the cart
     * quote's `perVendor[].deliveryMinimum`; checkout names the shop from it.
     */
    | "ORDER_BELOW_DELIVERY_MINIMUM"
    | "CANCELLATION_NOT_ALLOWED"
    // ─── Customer-paid delivery (ADR-A11, 2026-10-04) ──────────────────────────
    /**
     * 422 — checkout asked `deliveryFeePayment: "cash_to_rider"` and it cannot be
     * honoured. `details.reason`: `cash_on_delivery` · `not_customer_paid` ·
     * `no_delivery_fee` · `agency_declines_cash` (+ `vendorId`, `agencyIds`).
     * Nothing was created; the fix is paying delivery with the order.
     */
    | "DELIVERY_FEE_CASH_NOT_AVAILABLE"
    | "DELIVERY_FEE_PROPOSAL_NOT_FOUND"
    /** 409 — somebody else answered it first. Re-read, never retry. */
    | "DELIVERY_FEE_PROPOSAL_NOT_PENDING"
    | "DELIVERY_FEE_PROPOSAL_NOT_YOURS"
    | "DELIVERY_FEE_PROPOSAL_STALE"
    | "DELIVERY_FEE_PROPOSAL_SETTLEMENT_CONFLICT"
    /** 409 — the figure was edited since it was shown (`details.currentVersion`). Re-read and re-show. */
    | "DELIVERY_FEE_PROPOSAL_VERSION_MISMATCH"
    | "DELIVERY_FEE_PROPOSAL_ORDER_NOT_PAID"
    // ─── The customer proposes a fee (ADR-A12, 2026-10-14) ─────────────────────
    /** 422 — the shop pays this parcel's delivery (`details.deliveryPayer`). The button never shows there. */
    | "DELIVERY_FEE_PROPOSAL_NOT_PAYER"
    /** 422 — picked up already, or not yet with a delivery company. Re-read. */
    | "DELIVERY_FEE_PROPOSAL_WINDOW_CLOSED"
    /** 409 — a fee change already waits on this parcel, the customer's or the company's. Re-read. */
    | "DELIVERY_FEE_PROPOSAL_ALREADY_PENDING"
    /** 422 — two proposals on this parcel already (withdrawn ones do not count). Hide the button. */
    | "DELIVERY_FEE_PROPOSAL_LIMIT_REACHED"
    /** 422 — the amount is the current fee, or an edit changes nothing. */
    | "DELIVERY_FEE_PROPOSAL_NO_CHANGE"
    | "DELIVERY_FEE_TOPUP_IN_PROGRESS"
    | "DELIVERY_FEE_TOPUP_NOT_DUE"
    | "COMBINED_DELIVERY_REQUEST_NOT_FOUND"
    /** 422 — fewer than two eligible parcels. `details.reason`: agency · cart · status · payer · pending · limit · too_few. */
    | "COMBINED_DELIVERY_REQUEST_INELIGIBLE"
    | "COMBINED_DELIVERY_REQUEST_ALREADY_OPEN"
    | "COMBINED_DELIVERY_REQUEST_NOT_OPEN"
    // ─── Shipment ──────────────────────────────────────────────────────────────
    | "SHIPMENT_NOT_FOUND"
    | "SHIPMENT_INVALID_STATUS_TRANSITION"
    | "SHIPMENT_REJECTION_NOT_ALLOWED"
    | "SHIPMENT_AGENT_NOT_IN_AGENCY"
    | "SHIPMENT_ACCESS_DENIED"
    | "SHIPMENT_ALREADY_CONFIRMED"
    | "SHIPMENT_CONFIRMATION_NOT_ALLOWED"
    | "SHIPMENT_OFFER_NOT_FOUND"
    | "SHIPMENT_OFFER_NOT_PENDING"
    | "SHIPMENT_OFFER_EXPIRED"
    | "SHIPMENT_NOT_OFFERABLE"
    | "SHIPMENT_ALREADY_HAS_AGENT"
    | "SHIPMENT_ALREADY_HAS_PENDING_OFFER"
    | "SHIPMENT_NO_ELIGIBLE_AGENTS"
    | "SHIPMENT_AGENT_NOT_ASSIGNED"
    | "SHIPMENT_NOT_REASSIGNABLE"
    | "SHIPMENT_REASSIGNMENT_NOT_ALLOWED"
    | "SHIPMENT_REASSIGN_SAME_AGENT"
    | "SHIPMENT_REASSIGN_REQUIRES_MANUAL_AGENT"
    | "SHIPMENT_REASSIGNMENT_CONFLICT"
    // ─── Config / Infra ────────────────────────────────────────────────────────
    | "CONFIG_MISSING_WA_ACCESS_TOKEN"
    | "CONFIG_MISSING_WA_PHONE_ID"
    | "CONFIG_MISSING_STORAGE_PROVIDER"
    | "CONFIG_NOTIFICATION_CATALOG_INCOMPLETE"
    | "CONFIG_INVALID_STORAGE_PROVIDER"
    | "CONFIG_INVALID_GEO_PROVIDER"
    | "STORAGE_UPLOAD_FAILED"
    | "UPLOAD_POLICY_VIOLATION"
    // ─── Geo / Geocoding ───────────────────────────────────────────────────────
    | "GEO_PROVIDER_NOT_CONFIGURED"
    | "GEO_PROVIDER_UNAVAILABLE"
    | "GEO_SEARCH_FAILED"
    // ─── Mail ──────────────────────────────────────────────────────────────────
    | "MAIL_TEMPLATE_NOT_FOUND"
    /**
     * 502, `category: "external_service"`. Every provider in the backend's mail
     * chain refused or failed, so the message was never sent.
     *
     * ⚠ **Retryable — it must not be presented as a crash.** Two routes this
     * app calls await the send and deliberately do not catch it, so it reaches
     * the client: `POST /api/auth/send-email-verification` and
     * `PATCH /api/me/email`. Before the provider chain landed it surfaced as an
     * unclassified `500`, so anything keying on that status is now wrong.
     * Nothing about the account changed — keep the person on the form and let
     * them press the button again.
     *
     * Not an edge case: customers registered through the bot always have
     * `email_verified = false`, even when the bot captured the address, so the
     * verification send is the normal path for every customer with an email.
     *
     * `details` is dropped at the boundary for `external_service`, so the
     * per-provider `attempts` the backend attaches never arrive — there is
     * nothing to parse, and `requestId` is the only handle it leaves.
     *
     * `POST /api/auth/forgot-password` never raises it. That route swallows
     * mail failures on purpose, so that whether the send worked cannot be used
     * to learn which addresses are registered.
     */
    | "MAIL_ALL_PROVIDERS_FAILED"
    // ─── Catalog / Inventory ───────────────────────────────────────────────────
    | "CATALOG_INSUFFICIENT_STOCK"
    | "CATALOG_OVERSALE_NOT_ALLOWED"
    | "CATALOG_INVALID_CSV_FORMAT"
    | "CATALOG_BULK_VALIDATION_FAILED"
    | "CATALOG_RESERVATION_EXPIRED"
    | "CATALOG_TRANSACTION_LIMIT_EXCEEDED"
    | "CATALOG_PRODUCT_NOT_FOUND"
    | "CATALOG_PRODUCT_ACCESS_DENIED"
    | "CATALOG_PRODUCT_INVALID_STATE"
    | "CATALOG_PRODUCT_INVALID_TITLE"
    | "CATALOG_PRODUCT_NO_DESCRIPTION"
    | "CATALOG_PRODUCT_ALREADY_PUBLISHED"
    | "CATALOG_PRODUCT_NO_VARIANTS"
    | "CATALOG_PRODUCT_NO_DEFAULT_VARIANT"
    | "CATALOG_PRODUCT_DIGITAL_NO_ASSET"
    | "CATALOG_PRODUCT_SERVICE_NO_DURATION"
    | "CATALOG_PRODUCT_SERVICE_NO_CAPACITY"
    | "CATALOG_PRODUCT_SERVICE_NO_AVAILABILITY"
    | "CATALOG_PRODUCT_VARIANT_ZERO_PRICE"
    | "CATALOG_PRODUCT_NOT_DIGITAL"
    | "CATALOG_PRODUCT_NO_DIGITAL_CONFIG"
    | "CATALOG_PRODUCT_NO_DELIVERY_AGENCY"
    | "CATALOG_PRODUCT_NO_PICKUP_LOCATION"
    | "CATALOG_PRODUCT_INVALID_PICKUP_LOCATION"
    | "CATALOG_PRODUCT_VECTORISATION_PENDING"
    | "CATALOG_PRODUCT_VECTORISATION_NOT_ELIGIBLE"
    | "CATALOG_PRODUCT_INVALID_TYPE"
    | "CATALOG_VARIANT_NOT_FOUND"
    | "CATALOG_VARIANT_ACCESS_DENIED"
    | "CATALOG_VARIANT_ARCHIVED"
    | "CATALOG_VARIANT_INVALID_STOCK"
    | "CATALOG_VARIANT_INVALID_PRICE"
    | "CATALOG_VARIANT_COMPARE_PRICE_INVALID"
    | "CATALOG_VARIANT_LIMIT_EXCEEDED"
    | "CATALOG_VARIANT_NO_OPTIONS"
    | "CATALOG_VARIANT_OPTION_EMPTY"
    | "CATALOG_VARIANT_INSUFFICIENT_STOCK"
    | "CATALOG_VARIANT_UNSUPPORTED_TYPE"
    | "CATALOG_VARIANT_NO_DIGITAL_ASSET"
    | "CATALOG_DIGITAL_VARIANT_LIMIT_EXCEEDED"
    | "CATALOG_SERVICE_VARIANT_EXISTS"
    | "CATALOG_VARIANT_INVALID_QUANTITY"
    | "CATALOG_VARIANT_STOCK_ONLY_PHYSICAL"
    | "CATALOG_VARIANT_RESERVATION_CONFLICT"
    | "CATALOG_VARIANT_RESERVATION_NOT_FOUND"
    | "CATALOG_VARIANT_SKU_EXISTS"
    | "CATALOG_OPTION_NOT_FOUND"
    | "CATALOG_OPTION_ACCESS_DENIED"
    | "CATALOG_OPTION_LIMIT_EXCEEDED"
    | "CATALOG_OPTION_DUPLICATE_NAME"
    | "CATALOG_OPTION_REQUIRES_VALUES"
    | "CATALOG_OPTION_DUPLICATE_VALUE"
    | "CATALOG_OPTION_VALUES_EXIST"
    | "CATALOG_OPTION_REQUIRES_NO_OPTIONS"
    | "CATALOG_INVALID_OPTION_ID"
    | "CATALOG_INVALID_CSV"
    | "CATALOG_DIGITAL_ASSET_ALREADY_EXISTS"
    | "CATALOG_DIGITAL_ASSET_MISSING"
    | "CATALOG_DIGITAL_CONFIG_MISSING"
    | "CATALOG_FILE_TOO_LARGE"
    | "CATALOG_FILE_TYPE_INVALID"
    | "CATALOG_DIGITAL_ASSET_MISSING_FILE"
    | "CATALOG_DIGITAL_ASSET_NOT_FOUND"
    | "CATALOG_FILE_NOT_FOUND"
    | "CATALOG_FILE_ALREADY_ATTACHED"
    | "CATALOG_FILE_STILL_REFERENCED"
    | "CATALOG_IMAGE_LIMIT_EXCEEDED"
    | "CATALOG_BOOKING_PRODUCT_NOT_FOUND"
    | "CATALOG_BOOKING_INVALID_PRODUCT_TYPE"
    | "CATALOG_BOOKING_MISSING_SERVICE_CONFIG"
    | "CATALOG_BOOKING_PRODUCT_NOT_ACTIVE"
    | "CATALOG_BOOKING_INVALID_PRICE"
    | "CATALOG_BOOKING_NOT_IMPLEMENTED"
    | "CATALOG_BULK_LIMIT_EXCEEDED"
    | "CATALOG_BULK_EMPTY"
    | "CATALOG_BULK_TRANSACTION_LIMIT"
    | "CATALOG_BULK_UPDATE_FAILED"
    | "CATALOG_DIGITAL_ASSET_ACCESS_DENIED"
    | "CATALOG_SHIPPING_NOT_FOUND"
    | "CATALOG_SHIPPING_ACCESS_DENIED"
    // ─── Analytics ─────────────────────────────────────────────────────────────
    | "ANALYTICS_INVALID_DATE_RANGE"
    | "ANALYTICS_UNSUPPORTED_TIMEZONE"
    | "ANALYTICS_AGGREGATION_NOT_READY"
    | "ANALYTICS_DATE_RANGE_EXCEEDED"
    // ─── Delivery ──────────────────────────────────────────────────────────────
    | "DELIVERY_AGENCY_NOT_FOUND"
    | "DELIVERY_AGENT_NOT_FOUND"
    | "DELIVERY_AGENCY_ALREADY_EXISTS"
    | "DELIVERY_ONBOARDING_STEP_INVALID"
    | "DELIVERY_ONBOARDING_STEP_INCOMPLETE"
    | "DELIVERY_ONBOARDING_ALREADY_COMPLETED"
    | "DELIVERY_ONBOARDING_CONCURRENT_MODIFICATION"
    | "DELIVERY_POLICY_DOCUMENT_MISSING"
    | "DELIVERY_POLICY_DOCUMENT_TYPE_INVALID"
    | "DELIVERY_INVITE_NOT_FOUND"
    | "DELIVERY_INVITE_ALREADY_PENDING"
    | "DELIVERY_AGENT_ALREADY_IN_AGENCY"
    | "DELIVERY_AGENT_NOT_IN_AGENCY"
    | "DELIVERY_AGENT_HAS_ACTIVE_SHIPMENTS"
    | "DELIVERY_AGENCY_NOTIFICATION_NOT_FOUND"
    | "DELIVERY_AGENCY_NOTIFICATION_CHANNEL_NOT_VERIFIED"
    | "DELIVERY_AGENCY_NOTIFICATION_DELIVERY_FAILED"
    | "DELIVERY_AGENT_NOTIFICATION_NOT_FOUND"
    | "DELIVERY_AGENT_NOTIFICATION_CHANNEL_NOT_VERIFIED"
    | "DELIVERY_AGENT_NOTIFICATION_DELIVERY_FAILED"
    // ─── Agent (profile, membership, availability, tracking) ───────────────────
    | "AGENT_NOT_FOUND"
    | "AGENT_NOT_ACTIVE"
    | "AGENT_SUSPENDED"
    | "AGENT_MEMBERSHIP_NOT_FOUND"
    | "AGENT_MEMBERSHIP_ALREADY_EXISTS"
    | "AGENT_MEMBERSHIP_NOT_PENDING"
    | "AGENT_MEMBERSHIP_NOT_APPROVED"
    | "AGENT_MEMBERSHIP_ALREADY_APPROVED"
    | "AGENT_MEMBERSHIP_SUSPENDED"
    | "AGENT_MEMBERSHIP_NOT_SUSPENDED"
    | "AGENT_MEMBERSHIP_INVALID_TRANSITION"
    | "AGENT_MEMBERSHIP_LIMIT_REACHED"
    | "AGENT_MEMBERSHIP_HAS_ACTIVE_SHIPMENTS"
    | "AGENT_TRANSFER_SAME_AGENCY"
    | "AGENT_AVAILABILITY_INVALID_TRANSITION"
    | "AGENT_AT_CAPACITY"
    | "AGENT_TRACKING_NOT_ALLOWED"
    | "AGENT_DEVICE_LOCATION_DISABLED"
    | "AGENT_DEVICE_STATE_UNKNOWN"
    | "AGENT_NOT_ELIGIBLE_FOR_ASSIGNMENT"
    | "AGENT_COD_THRESHOLD_OUT_OF_BOUNDS"
    | "AGENT_COD_THRESHOLD_BELOW_ALLOCATED"
    | "AGENT_CAPACITY_OUT_OF_BOUNDS"
    | "AGENT_CAPACITY_BELOW_IN_USE"
    | "AGENT_KYC_NOT_VERIFIED"
    | "AGENT_PLATFORM_BANNED"
    | "AGENT_PAYOUT_DETAILS_MISSING"
    | "AGENT_SERVICE_TOKEN_INVALID"
    | "AGENT_SERVICE_TOKEN_NOT_CONFIGURED"
    // ─── Contract (agent ⇄ agency delivery contracts) ──────────────────────────
    | "CONTRACT_COD_THRESHOLD_OUT_OF_BOUNDS"
    | "CONTRACT_COD_THRESHOLD_EXCEEDS_HEADROOM"
    | "CONTRACT_COD_THRESHOLD_BELOW_OUTSTANDING"
    | "CONTRACT_NOT_FOUND"
    | "CONTRACT_INVALID_TRANSITION"
    | "CONTRACT_HAS_OUTSTANDING_COD"
    | "CONTRACT_HAS_UNPAID_EARNINGS"
    | "CONTRACT_TRANSITION_NOT_PERMITTED"
    | "CONTRACT_STATUS_REQUEST_NOT_FOUND"
    | "CONTRACT_STATUS_REQUEST_NOT_PENDING"
    | "CONTRACT_STATUS_REQUEST_ALREADY_PENDING"
    | "CONTRACT_STATUS_REQUEST_NOT_YOURS"
    | "CONTRACT_COVERAGE_OUTSIDE_AGENT_RADIUS"
    | "CONTRACT_SHIPMENT_VALUE_EXCEEDED"
    | "CONTRACT_FEE_SPLIT_INVALID"
    | "CONTRACT_SETTLEMENT_INVALID_AMOUNT"
    | "CONTRACT_SETTLEMENT_EXCEEDS_OUTSTANDING"
    // ─── Connection (vendor ⇄ agency linking) ──────────────────────────────────
    | "CONNECTION_NOT_FOUND"
    | "CONNECTION_VENDOR_NOT_FOUND"
    | "CONNECTION_ALREADY_EXISTS"
    | "CONNECTION_INVALID_STATUS_TRANSITION"
    | "CONNECTION_NOT_PENDING"
    | "CONNECTION_NOT_PAUSED"
    | "CONNECTION_NOT_REQUESTER"
    | "CONNECTION_NOT_APPROVER"
    | "CONNECTION_WRONG_REAPPROVAL_PARTY"
    | "CONNECTION_NOT_ACTIVE"
    // ─── Customer ──────────────────────────────────────────────────────────────
    | "CUSTOMER_NOT_FOUND"
    | "CUSTOMER_ADDRESS_NOT_FOUND"
    /**
     * 400 (2026-10-02) — an address's `geo` names no region of its country, by
     * region or by city. `details`: `{ region, city, countryCode, addressId?,
     * allowedRegions }`. Resend with `geo.components.region` = a picked `key`;
     * see `lib/shop/address-region.ts`. POST/PATCH addresses and checkout.
     */
    | "ADDRESS_REGION_INVALID"
    | "CUSTOMER_PAYMENT_METHOD_NOT_FOUND"
    // ─── Payment methods (saved instruments) ───────────────────────────────────
    | "PAYMENT_METHOD_NOT_FOUND"
    | "PAYMENT_METHOD_LIMIT_REACHED"
    // ─── User ──────────────────────────────────────────────────────────────────
    | "USER_NOT_FOUND"
    | "USER_INVALID_PASSWORD"
    /**
     * 409 from `POST /api/me/close` when the account is not `active` — in
     * practice, a second closure request that lost the race to the first.
     */
    | "USER_STATUS_CONFLICT"
    | "ACCOUNT_CLOSURE_ROLE_NOT_ELIGIBLE"
    | "ACCOUNT_CLOSURE_ORDERS_IN_FLIGHT"
    | "ACCOUNT_CLOSURE_REFERRAL_BALANCE"
    // ─── Referral program (api-doc/me/referrals.md) ────────────────────────────
    | "REFERRAL_PROGRAM_DISABLED"
    | "REFERRAL_ALREADY_APPLIED"
    | "REFERRAL_REAPPLY_NOT_ALLOWED"
    | "REFERRAL_PARTNER_NOT_FOUND"
    | "REFERRAL_BALANCE_FROZEN"
    | "REFERRAL_PAYOUT_METHOD_MANAGED_ELSEWHERE"
    // ─── Service listings (api-doc/customer/service-listings.md) ──────────────
    /** 404. The listing is not public (draft, suspended, archived, or a wrong slug). */
    | "LISTING_NOT_FOUND"
    /** 422. Deliberately one sentence for every reason the business can't be reached. */
    | "LISTING_UNREACHABLE"
    /** 422. Today's unlock limit toward this business (the platform day, Africa/Douala). */
    | "LISTING_REVEAL_DAILY_LIMIT"
    /** 422. The business has not given that contact detail. */
    | "LISTING_FIELD_UNAVAILABLE"
    /** 422. The video link no longer plays. */
    | "LISTING_VIDEO_UNAVAILABLE"
    /** 404 from the consent PUT: no unlocked contact from that business. */
    | "LISTING_LEAD_NOT_FOUND"
    // ─── Role closure requested by an administrator (api-doc/me/role-closure.md)
    /** 404. No pending request for the role signed in. */
    | "ROLE_CLOSURE_REQUEST_NOT_FOUND"
    /** 409. It expired, or was answered or withdrawn, between the read and the write. */
    | "ROLE_CLOSURE_REQUEST_EXPIRED"
    /** 422. Something live is attached; `details.blockers` lists it. Never retry. */
    | "ROLE_CLOSURE_BLOCKED"
    /**
     * 409: this role was closed on the account and cannot be reopened. From
     * add-role, and — since team accounts (O-24) — from a password sign-in by
     * a former staff member who had closed a customer account before. The
     * login page words it for the account ("This account was closed…"),
     * because to that person the customer profile IS the account. Never retry.
     */
    | "ROLE_CLOSED"
    /**
     * 409 from `POST /api/me/close`: the account owns a vendor or agency
     * business that still has staff (api-doc/me/account-closure.md). An owner
     * hears `ACCOUNT_CLOSURE_ROLE_NOT_ELIGIBLE` first, so the storefront should
     * never see it; listed so the type covers the endpoint.
     */
    | "TEAM_MEMBERS_REMAIN"
    /**
     * ─── Contact change (`login_email` / `login_phone`) ──────────────────────
     *
     * ⚠ `CONTACT_CHANGE_EXPIRED` and `CONTACT_CHANGE_TOKEN_INVALID` are separate
     * codes on purpose, and the contract asks callers not to collapse them:
     * *"start again"* and *"check the link you clicked"* are different
     * instructions to a person holding a dead link.
     *
     * `CONTACT_CHANGE_IDENTIFIER_TAKEN` reaches the **confirm** screen, not only
     * the request form — the address was free when the change was opened and
     * somebody claimed it in the hour since, which the service re-checks so the
     * swap answers 409 rather than hitting the unique index and answering 500.
     *
     * `CONTACT_CHANGE_PHONE_UNPROVEN` belongs to `POST /api/me/phone/confirm`,
     * the connection proof the bot surface uses. The storefront confirms a phone
     * change with a WhatsApp code instead (`PHONE_VERIFICATION_*` below), so it
     * should never see this one.
     */
    | "CONTACT_CHANGE_SAME_IDENTIFIER"
    | "CONTACT_CHANGE_IDENTIFIER_TAKEN"
    | "CONTACT_CHANGE_NOT_PENDING"
    | "CONTACT_CHANGE_EXPIRED"
    | "CONTACT_CHANGE_TOKEN_INVALID"
    | "CONTACT_CHANGE_PHONE_UNPROVEN"
    /**
     * ─── Phone verification (`/api/me/phone/verify/*`, WhatsApp code) ─────────
     *
     * `CODE_INVALID` and `CODE_EXPIRED` are distinct on purpose — retype versus
     * request a new code. `CODE_INVALID` carries `details.attemptsLeft`;
     * `RESEND_TOO_SOON` carries `details.retryAfterSeconds`.
     *
     * `DELIVERY_FAILED` is a 502 in the masked `external_service` category, so
     * its message is the registry default and it has no `details`. Every route
     * — free text and template — was already tried: show a Resend button and a
     * way to reach support, never "message the bot first", never "we are down".
     */
    | "PHONE_VERIFICATION_NO_TARGET"
    | "PHONE_VERIFICATION_CODE_INVALID"
    | "PHONE_VERIFICATION_CODE_EXPIRED"
    | "PHONE_VERIFICATION_TOO_MANY_ATTEMPTS"
    | "PHONE_VERIFICATION_RESEND_TOO_SOON"
    | "PHONE_VERIFICATION_DELIVERY_FAILED"
    // ─── Store ─────────────────────────────────────────────────────────────────
    | "STORE_NOT_FOUND"
    | "STORE_SLUG_TAKEN"
    // ─── Vendor ────────────────────────────────────────────────────────────────
    | "VENDOR_UNSUPPORTED_FISCAL_CALENDAR"
    | "VENDOR_FISCAL_CALENDAR_INVALID"
    | "VENDOR_BUSINESS_ADDRESS_IN_USE"
    | "VENDOR_NOTIFICATION_NOT_FOUND"
    | "VENDOR_NOTIFICATION_CHANNEL_NOT_VERIFIED"
    | "VENDOR_NOTIFICATION_DELIVERY_FAILED"
    | "VENDOR_ONBOARDING_CONCURRENT_MODIFICATION"
    | "VENDOR_ONBOARDING_STEP_INCOMPLETE"
    | "VENDOR_ONBOARDING_STEP_INVALID"
    | "VENDOR_ONBOARDING_ALREADY_COMPLETED"
    | "VENDOR_CUSTOMER_NOT_FOUND"
    | "VENDOR_CUSTOMER_FLAG_NOT_FOUND"
    | "VENDOR_CUSTOMER_FLAG_DUPLICATE"
    | "VENDOR_POLICY_DOCUMENT_MISSING"
    | "VENDOR_POLICY_DOCUMENT_TYPE_INVALID"
    // ─── Cart ──────────────────────────────────────────────────────────────────
    | "CART_VARIANT_REQUIRED"
    | "CART_PRODUCT_NOT_FOUND"
    | "CART_SERVICE_PRODUCT_NOT_ALLOWED"
    | "CART_VARIANT_NOT_FOUND"
    /**
     * 404. That line is not in the cart — raised by the quantity `PATCH` and the
     * per-variant `DELETE`.
     *
     * Distinct from `CART_VARIANT_NOT_FOUND`, which means the variant does not
     * exist in the *catalogue*. This one means it exists and simply is not in
     * this cart: a stale tab, or another device removed it. Reload the cart
     * rather than reporting a broken product.
     */
    | "CART_ITEM_NOT_FOUND"
    | "CART_VARIANT_PRODUCT_MISMATCH"
    | "CART_DIGITAL_QUANTITY_MUST_BE_ONE"
    | "CART_MIXED_PRODUCT_TYPES"
    | "CART_DIGITAL_LIMIT_REACHED"
    | "CART_NOT_FOUND"
    | "CART_EMPTY_CHECKOUT"
    // ─── Prices agreed in chat (api-doc/customer/cart.md § Negotiated prices) ──
    //
    // The five ways a presented price lock is refused. Raised at BOTH
    // add-to-cart (where the lock is only peeked) and checkout (where it is
    // spent), so a lock that passed going into the basket can still be refused
    // at the till — the vendor's window is re-read at that moment.
    //
    // All five are client-safe categories on purpose: the bargaining agent has
    // to be able to say what happened and reopen the negotiation, and a refusal
    // filtered down to "an unexpected error occurred" dead-ends a customer
    // mid-haggle.
    //
    // ⚠ Treat an unrecognised NEGOTIATION_LOCK_* as NEGOTIATION_LOCK_INVALID.
    // The resolver lives in another module and may grow a reason before this
    // union does; the fall-through is always a refusal, never permission.
    //
    // Recovery is the same for all five: drop the lock and add the line at its
    // ordinary price, or send the shopper back to chat. NEVER retry the lock.
    /** 404. The reference names no lock at all. */
    | "NEGOTIATION_LOCK_INVALID"
    /** 422. The lock aged out. */
    | "NEGOTIATION_LOCK_EXPIRED"
    /** 409. Already spent on an order. */
    | "NEGOTIATION_LOCK_CONSUMED"
    /** 422. Presented for a different variant, or a different quantity. */
    | "NEGOTIATION_LOCK_VARIANT_MISMATCH"
    /** 409. The vendor changed the price since the deal was struck. */
    | "NEGOTIATION_LOCK_WINDOW_MOVED"
    /**
     * 409, checkout only. The price a returning customer paid last time stopped
     * applying after the last basket read. Nothing was ordered and the basket is
     * already re-priced: re-read, re-quote, wait for a fresh tap. NEVER retry.
     * `details: { variantId, previousPrice, currentPrice }`.
     */
    | "REPEAT_PRICE_NO_LONGER_AVAILABLE"
    // ─── Booking ───────────────────────────────────────────────────────────────
    | "BOOKING_PRODUCT_NOT_FOUND"
    | "BOOKING_USER_NOT_FOUND"
    | "BOOKING_NOT_FOUND"
    | "BOOKING_UNAUTHORIZED"
    | "BOOKING_ALREADY_CANCELLED"
    | "BOOKING_CALENDAR_SYNC_FAILED"
    | "BOOKING_INVALID_STATUS_TRANSITION"
    | "BOOKING_PAYMENT_NOT_REQUIRED"
    | "BOOKING_ALREADY_PAID"
    | "BOOKING_INVALID_PAYMENT_METHOD"
    | "BOOKING_TERMINAL_STATE"
    | "BOOKING_SLOT_NOT_LOCKED"
    | "BOOKING_SLOT_LOCKED"
    | "BOOKING_FORBIDDEN"
    | "BOOKING_INVALID_SLOT_ID"
    | "BOOKING_NOT_RESCHEDULABLE"
    | "BOOKING_SLOT_FULL"
    /** 422. A group class takes one slot per booking. */
    | "BOOKING_MULTI_SLOT_NOT_SUPPORTED"
    /** 422. The vendor comes to the customer, and no `addressId` was sent. */
    | "BOOKING_ADDRESS_REQUIRED"
    /** 404. `addressId` is not one of the customer's saved addresses. */
    | "BOOKING_ADDRESS_NOT_FOUND"
    /** 422. The vendor removed the address this service happens at. */
    | "BOOKING_LOCATION_UNAVAILABLE"
    /** 409. A new time is already waiting for an answer. */
    | "BOOKING_PROPOSAL_PENDING"
    /** 404. Nothing open to accept, decline or withdraw (or it lapsed). */
    | "BOOKING_PROPOSAL_NOT_FOUND"
    /** 403. Answering your own request, or withdrawing the vendor's. */
    | "BOOKING_PROPOSAL_NOT_YOURS"
    /** 409. This customer already used their one reminder. `details.sentAt` says when. */
    | "BOOKING_REMINDER_ALREADY_SENT"
    /** 409. Not confirmed, or already started: the booking changed since the page loaded. */
    | "BOOKING_REMINDER_NOT_APPLICABLE"
    /** 404. No proposed price is open: withdrawn, lapsed, or answered in another tab. */
    | "BOOKING_PRICE_PROPOSAL_NOT_FOUND"
    // ─── Availability rules (service products) ─────────────────────────────────
    | "AVAILABILITY_PRODUCT_NOT_FOUND"
    | "AVAILABILITY_RULE_NOT_FOUND"
    | "AVAILABILITY_INVALID_PRODUCT_TYPE"
    | "AVAILABILITY_INVALID_TIME_RANGE"
    | "AVAILABILITY_TIME_OVERLAP"
    | "AVAILABILITY_FORBIDDEN"
    // ─── Admin ─────────────────────────────────────────────────────────────────
    | "ADMIN_NOT_FOUND"
    | "ADMIN_FORBIDDEN"
    // ─── Billing (plans & credit wallet) ───────────────────────────────────────
    | "BILLING_PLAN_NOT_FOUND"
    | "BILLING_PLAN_INACTIVE"
    | "BILLING_PLAN_ROLE_MISMATCH"
    | "BILLING_PLAN_CODE_EXISTS"
    | "BILLING_PENDING_PLAN_EXISTS"
    | "BILLING_INSUFFICIENT_CREDITS"
    | "BILLING_LIMIT_EXCEEDED"
    | "BILLING_WALLET_CONFLICT"
    | "BILLING_TOPUP_NOT_FOUND"
    | "BILLING_TOPUP_PACK_NOT_FOUND"
    | "BILLING_TOPUP_INVALID_STATE"
    | "BILLING_PLAN_PURCHASE_NOT_FOUND"
    | "BILLING_PLAN_NOT_PURCHASABLE"
    | "BILLING_PURCHASE_INVALID_STATE"
    // ─── Earnings (commission, escrow & payout ledger) ─────────────────────────
    | "EARNINGS_INVALID_SPLIT"
    | "EARNINGS_ALLOCATION_NOT_FOUND"
    | "EARNINGS_ALREADY_COMPLETED"
    | "EARNINGS_ORDER_NOT_CONFIRMABLE"
    | "EARNINGS_FORBIDDEN"
    | "EARNINGS_PAYOUT_ALREADY_PENDING"
    | "EARNINGS_PAYOUT_METHOD_MISSING"
    | "EARNINGS_PAYOUT_NO_AVAILABLE_BALANCE"
    | "EARNINGS_PAYOUT_BELOW_MINIMUM"
    | "EARNINGS_PAYOUT_REQUEST_NOT_FOUND"
    | "EARNINGS_PAYOUT_REQUEST_NOT_PENDING"
    // ─── COD (cash on delivery) ────────────────────────────────────────────────
    | "COD_NOT_AVAILABLE_FOR_DIGITAL"
    /**
     * 422 (2026-10-02) — a shop in the cart has switched cash on delivery off.
     * `details`: `{ vendorId }`. Raised by a COD checkout only, before the agency
     * rules below. Predicted by the cart quote since 2026-10-03
     * (`cashOnDelivery.reason: "vendor_not_accepted"`).
     */
    | "COD_VENDOR_NOT_ACCEPTED"
    /**
     * 422 (2026-10-10) — an administrator switched cash on delivery off for this
     * customer's ACCOUNT. No `details`, and the reason is never sent. Raised by
     * a COD checkout, before any shop or agency rule; the cart quote predicts it
     * (`cashOnDelivery.reason: "customer_restricted"`). No change to the basket
     * helps: offer online payment and point at support.
     */
    | "COD_CUSTOMER_RESTRICTED"
    | "COD_AGENCY_NOT_SUPPORTED"
    | "COD_ORDER_AMOUNT_EXCEEDS_LIMIT"
    | "COD_COLLECTION_NOT_FOUND"
    | "COD_COLLECTION_ALREADY_COLLECTED"
    | "COD_COLLECTION_NOT_COLLECTIBLE"
    | "COD_INVALID_CODE"
    | "COD_CODE_ATTEMPTS_EXCEEDED"
    | "COD_CODE_RESEND_TOO_SOON"
    | "COD_AGENT_NOT_ASSIGNED"
    | "COD_AGENT_EXPOSURE_EXCEEDED"
    | "COD_AGENT_TRUST_TOO_LOW"
    | "COD_AGENT_HAS_OUTSTANDING_CASH"
    | "COD_DEPOSIT_INVALID_AMOUNT"
    | "COD_DEPOSIT_EXCEEDS_BALANCE"
    | "COD_DEPOSIT_NOT_FOUND"
    | "COD_DEPOSIT_ALREADY_RESOLVED"
    | "COD_DEPOSIT_REFERENCE_REQUIRED"
    | "COD_DEPOSIT_AGENCY_ALREADY_SETTLED"
    | "COD_DEPOSIT_WRONG_RECIPIENT"
    | "COD_REMITTANCE_INVALID_AMOUNT"
    | "COD_REMITTANCE_EXCEEDS_LIABILITY"
    | "COD_REMITTANCE_NOT_FOUND"
    | "COD_REMITTANCE_ALREADY_RESOLVED"
    | "COD_DISCREPANCY_NOT_FOUND"
    | "COD_DISCREPANCY_ALREADY_RESOLVED"
    // ─── Reviews (api-doc/reviews.md · api-doc/customer/reviews.md) ────────────
    /**
     * 404. No such subject, **or not the caller's** — one answer for both, so the
     * endpoint cannot be used to probe which ids are real.
     *
     * ⚠ The eligibility read does **not** always answer 200. Every *business*
     * refusal arrives as `200 { eligible: false, reason }`; this one throws a
     * 404. A client must handle both shapes.
     */
    | "REVIEW_SUBJECT_NOT_FOUND"
    | "REVIEW_NOT_ELIGIBLE"
    | "REVIEW_SUBJECT_NOT_REVIEWABLE"
    | "REVIEW_ALREADY_EXISTS"
    | "REVIEW_ROLE_NOT_ALLOWED"
    // ─── Storage ───────────────────────────────────────────────────────────────
    | "STORAGE_FILE_NOT_FOUND"
    /** The configured storage provider cannot stream bytes for a download. */
    | "STORAGE_DOWNLOAD_NOT_SUPPORTED"
    | "STORAGE_DELETE_FAILED"
    | "STORAGE_QUOTA_EXCEEDED"
    | "STORAGE_CLEANUP_FAILED"
    // ─── Command bus ───────────────────────────────────────────────────────────
    | "COMMAND_ALREADY_REGISTERED"
    | "COMMAND_NOT_FOUND"
    // ─── Blog / editorial ──────────────────────────────────────────────────────
    // Public reads produce only the first three; the rest belong to the admin
    // editor, which this app does not call. See api-doc/public/articles.md
    // § "The four outcomes" and api-doc/errors/README.md § "Blog / editorial".
    | "BLOG_ARTICLE_NOT_FOUND"
    /** 404 + `details.slug` — a retired slug. The *frontend* owes the 301. */
    | "BLOG_ARTICLE_MOVED"
    /** 410 + `details.categoryKey` — archived. Send the reader to the hub. */
    | "BLOG_ARTICLE_GONE"
    | "BLOG_ARTICLE_KEY_TAKEN"
    | "BLOG_ARTICLE_NOT_PUBLISHABLE"
    | "BLOG_ARTICLE_ALREADY_PUBLISHED"
    | "BLOG_ARTICLE_DELETE_NOT_ALLOWED"
    | "BLOG_SLUG_TAKEN"
    | "BLOG_SLUG_RESERVED"
    | "BLOG_AUTHOR_NOT_FOUND"
    | "BLOG_AUTHOR_KEY_TAKEN"
    | "BLOG_AUTHOR_IN_USE"
    // ─── Request-level rejections (malformed before any schema ran) ────────────
    // All three are `category: "validation"` and carry no `details`.
    //
    // ⚠️ These previously came back as `500 INTERNAL_SERVER_ERROR` — the server
    // blaming itself for the caller's payload. If a workaround keyed on that
    // ever appears here, it is now wrong (api-doc/errors/README.md §1b).
    /** The body is not parseable JSON at all. */
    | "REQUEST_BODY_INVALID"
    /** 413 — the body exceeds the ceiling set on the server's JSON parser. */
    | "REQUEST_BODY_TOO_LARGE"
    /** 415 — an unsupported `Content-Type` or charset. */
    | "REQUEST_MEDIA_TYPE_UNSUPPORTED"
    // ─── Rate limiting ─────────────────────────────────────────────────────────
    /**
     * 429, `category: "rate_limit"`, `details.retryAfterSeconds`. Raised by the
     * rate-limit middleware only — always safe to retry after the window
     * (api-doc/rate-limits.md).
     *
     * Distinct from `COD_CODE_RESEND_TOO_SOON`, which is also a 429 but is a
     * per-resource cooldown on one delivery code rather than a request-volume
     * ceiling; the two clear differently.
     */
    | "RATE_LIMIT_EXCEEDED"
    // ─── Generic (middleware / router fallbacks) ───────────────────────────────
    | "INTERNAL_SERVER_ERROR"
    | "NOT_FOUND"
    | "VALIDATION_ERROR";

/**
 * Codes the *client* raises, which the backend never sends.
 *
 * They are deliberately not part of `BackendErrorCode` — that union mirrors the
 * backend registry one-for-one and adding to it would break that guarantee —
 * but they travel through the same translation and display path, so they need
 * the same shape. Both have an `errors.<CODE>` key in every message bundle.
 *
 *   NETWORK_ERROR  the request never reached the server: no status, no body.
 *                  Raised from `isNetworkError()`. See lib/errors.
 *   UNKNOWN_ERROR  a throw we could not classify at all — the last resort.
 */
export type ClientErrorCode = "NETWORK_ERROR" | "UNKNOWN_ERROR";

/** Anything that can end up in front of a person, whoever raised it. */
export type ErrorCode = BackendErrorCode | ClientErrorCode;
