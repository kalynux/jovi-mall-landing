"use client";
/**
 * The `choose_workspace` step of sign-in (team accounts,
 * api-doc/auth/workspaces.md).
 *
 * A person with more than one workspace (two roles of their own, or a role plus
 * a staff seat in someone's business) proves their password once and picks
 * here. The website lists ALL of them (owner decision O-4): picking the
 * customer one signs in on this site, anything else is handed off to its app.
 *
 * The list is the server's, in the server's order, and only ids the server sent
 * are ever posted back. A workspace with `available: false` is shown, with its
 * reason, but cannot be picked: the server would refuse it, and the ticket is
 * spent by the attempt, so a refused pick costs the person a fresh sign-in.
 */
import { ArrowLeft, ArrowUpRight, Bike, Building2, Loader2, ShoppingBag, Store } from "lucide-react";
import { motion } from "framer-motion";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { Role, Workspace } from "@/lib/auth/auth.types";

const ROLE_ICON: Record<Role, React.ElementType> = {
  customer: ShoppingBag,
  vendor: Store,
  agency: Building2,
  agent: Bike,
  // Never listed on the website; here only because the map is total.
  admin: Store,
};

interface WorkspacePickerProps {
  workspaces: Workspace[];
  /** The id being entered, while its request is in flight. */
  pending: string | null;
  onPick: (workspace: Workspace) => void;
  onBack: () => void;
}

export default function WorkspacePicker({ workspaces, pending, onPick, onBack }: WorkspacePickerProps) {
  const t = useTranslations("auth.workspace");
  const tModal = useTranslations("modal");
  const format = useFormatter();

  const roleLabel = (role: Role) =>
    role === "admin" ? role : tModal(`roles.${role}.label` as Parameters<typeof tModal>[0]);

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3" role="list">
        {workspaces.map((ws, i) => {
          const Icon = ROLE_ICON[ws.role] ?? Store;
          const isTeam = ws.kind === "team";
          const title = isTeam ? ws.businessName || roleLabel(ws.role) : roleLabel(ws.role);
          const detail = isTeam
            ? ws.roleLabels && ws.roleLabels.length > 0
              ? format.list(ws.roleLabels)
              : t("teamMember")
            : t("ownAccount");
          const elsewhere = ws.app !== "customer";
          const disabled = !ws.available || pending !== null;
          const busy = pending === ws.id;

          return (
            <motion.li
              key={ws.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => onPick(ws)}
                disabled={disabled}
                aria-busy={busy || undefined}
                data-role={ws.role}
                className={cn(
                  "cb-role-card group relative flex w-full items-center gap-3 rounded-2xl border p-4 text-start",
                  "transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                  ws.available
                    ? "border-[var(--border)] bg-[var(--bg)] hover:-translate-y-0.5 hover:border-primary-400/40 hover:bg-[var(--bg-subtle)] hover:shadow-card-hover disabled:hover:translate-y-0"
                    : "cursor-not-allowed border-[var(--border)] bg-[var(--bg-subtle)] opacity-60",
                )}
              >
                <span className="cb-role-card__icon flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent-light)]">
                  {ws.logo?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a remote, unsized business logo
                    <img src={ws.logo.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
                  )}
                </span>

                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-semibold text-[var(--text-primary)]">
                      {title}
                    </span>
                    {isTeam && (
                      <span className="cb-role-card__badge shrink-0 rounded-full bg-[var(--accent-light)] px-2 py-0.5 font-display text-[9px] font-bold text-primary-600">
                        {roleLabel(ws.role)}
                      </span>
                    )}
                  </span>
                  <span className="truncate text-xs text-[var(--text-muted)]">{detail}</span>
                  {!ws.available && ws.reason ? (
                    <span className="text-xs font-medium text-red-600">{t(`reason.${ws.reason}` as Parameters<typeof t>[0])}</span>
                  ) : elsewhere ? (
                    <span className="text-[11px] text-[var(--text-muted)]">{t("opensOtherApp")}</span>
                  ) : null}
                </span>

                {busy ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--text-muted)]" aria-hidden="true" />
                ) : elsewhere && ws.available ? (
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] rtl:-scale-x-100" aria-hidden="true" />
                ) : null}
              </button>
            </motion.li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onBack}
        disabled={pending !== null}
        className="flex items-center justify-center gap-1.5 pt-1 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        {t("back")}
      </button>
    </div>
  );
}
