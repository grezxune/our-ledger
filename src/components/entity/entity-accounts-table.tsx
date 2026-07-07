"use client";

import { HelpCircle, Pencil, Trash2 } from "lucide-react";
import { ActionMenu } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import type { AccountPurpose, EntityAccount } from "@/lib/domain/types";

interface EntityAccountsTableProps {
  accounts: EntityAccount[];
  onEdit: (account: EntityAccount) => void;
  onDelete: (account: EntityAccount) => void;
}

export const ACCOUNT_PURPOSE_LABELS: Record<AccountPurpose, string> = {
  income: "Income",
  expense_funding: "Bill funding",
  credit_card: "Credit card",
  payoff_reserve: "Payoff reserve",
  other: "Other",
};

const PURPOSE_HELP =
  "Income: where money arrives. Bill funding: pays planned expenses. Credit card: balances to reconcile monthly. Payoff reserve: money set aside to clear balances. Other: everything else.";

function rowActions(account: EntityAccount, onEdit: (a: EntityAccount) => void, onDelete: (a: EntityAccount) => void) {
  return (
    <ActionMenu
      items={[
        { id: "edit", label: "Edit account", icon: <Pencil className="size-4" />, onSelect: () => onEdit(account) },
        { id: "remove", label: "Remove account", icon: <Trash2 className="size-4" />, onSelect: () => onDelete(account), tone: "danger" },
      ]}
      triggerAriaLabel={`Open actions for ${account.name}`}
    />
  );
}

/**
 * Dense accounts table with plain-language purpose pills, a help tooltip
 * explaining purposes, and a stacked mobile fallback (no horizontal scroll).
 */
export function EntityAccountsTable({ accounts, onEdit, onDelete }: EntityAccountsTableProps) {
  return (
    <>
      <table className="hidden w-full border-collapse text-sm md:table">
        <thead>
          <tr className="border-b border-line/80 text-left text-xs font-semibold tracking-wide text-foreground/60">
            <th className="py-2 pr-3 font-semibold uppercase">Account</th>
            <th className="py-2 pr-3 font-semibold uppercase">Institution</th>
            <th className="py-2 pr-3 font-semibold">
              <span className="inline-flex items-center gap-1">
                <span className="uppercase">Purpose</span>
                <Button
                  ariaLabel="About account purposes"
                  iconOnly
                  tooltip={PURPOSE_HELP}
                  type="button"
                  variant="secondary"
                >
                  <HelpCircle className="size-3.5" />
                </Button>
              </span>
            </th>
            <th className="py-2 pr-3 font-semibold uppercase">Currency</th>
            <th className="py-2 text-right font-semibold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr className="border-b border-line/40" key={account.id}>
              <td className="py-2 pr-3 font-medium text-foreground">{account.name}</td>
              <td className="py-2 pr-3 text-foreground/75">{account.institutionName || "—"}</td>
              <td className="py-2 pr-3">
                <StatusPill tone="neutral">{ACCOUNT_PURPOSE_LABELS[account.purpose]}</StatusPill>
              </td>
              <td className="py-2 pr-3 text-foreground/75">{account.currency}</td>
              <td className="py-2 text-right">{rowActions(account, onEdit, onDelete)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="flex flex-col divide-y divide-line/60 md:hidden">
        {accounts.map((account) => (
          <li className="flex items-start justify-between gap-3 py-3" key={account.id}>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{account.name}</p>
              <p className="truncate text-sm text-foreground/70">{account.institutionName || "No institution"}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusPill tone="neutral">{ACCOUNT_PURPOSE_LABELS[account.purpose]}</StatusPill>
                <span className="text-xs text-foreground/60">{account.currency}</span>
              </div>
            </div>
            {rowActions(account, onEdit, onDelete)}
          </li>
        ))}
      </ul>
    </>
  );
}
