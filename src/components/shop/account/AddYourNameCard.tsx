"use client";
/**
 * "Add your name": the storefront's profile-completion step, shown on the
 * account screen while the customer profile has no name.
 *
 * Bot sign-up always captures a name, so for years nobody reached this. It
 * exists for team accounts (O-24, api-doc/auth/workspaces.md § Former staff
 * become shoppers): a person who joined Wi-Mall only as a team member becomes a
 * shopper when their last seat ends, and their new customer profile takes the
 * name their business knew them by, which may be empty.
 *
 * `PATCH /api/customer/profile { name }`: 1–100 characters, trimmed by the
 * server. The response is the full profile, handed back so the screen updates
 * without a second read.
 */
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/shop/ds";
import { updateProfile } from "@/lib/shop/profile.api";
import { translateError } from "@/lib/auth/error-translator";
import type { CustomerProfile } from "@/lib/shop/customer.types";

const NAME_MAX = 100;

export function AddYourNameCard({ onSaved }: { onSaved: (profile: CustomerProfile) => void }) {
  const t = useTranslations("shop.account.nameMissing");
  const tErrors = useTranslations("errors");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    try {
      onSaved(await updateProfile({ name: trimmed }));
    } catch (err) {
      setError(translateError(tErrors, err));
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="add-your-name-title"
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        background: "var(--surface)",
        padding: 14,
        marginBottom: 12,
      }}
    >
      <h2
        id="add-your-name-title"
        style={{ fontSize: 15, fontWeight: 700, color: "var(--text-strong)", margin: 0 }}
      >
        {t("title")}
      </h2>
      <p className="muted" style={{ fontSize: 13, margin: "4px 0 10px" }}>
        {t("body")}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          maxLength={NAME_MAX}
          aria-label={t("label")}
          placeholder={t("label")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "add-your-name-error" : undefined}
          className="field"
          style={{ flex: 1, minWidth: 0 }}
        />
        <Button type="submit" size="md" disabled={busy || !name.trim()}>
          {busy ? t("saving") : t("save")}
        </Button>
      </form>
      {error && (
        <p id="add-your-name-error" role="alert" style={{ color: "var(--danger)", fontSize: 12.5, margin: "8px 0 0" }}>
          {error}
        </p>
      )}
    </section>
  );
}
