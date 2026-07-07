"use client";

import { useMemo, useState } from "react";
import { Landmark, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { CurrencyInputField, InputField, SelectField } from "@/components/ui/field";
import {
  INLINE_INPUT_CLASS,
  INLINE_SELECT_CLASS,
  MobileRowCard,
  PlanningSection,
  PlanningTableHead,
  RowActionsMenu,
} from "@/components/entity/planning-table";
import { formatCents } from "@/lib/format/currency";
import type { BudgetMonthlyAccountBalance, EntityAccount } from "@/lib/domain/types";

interface MonthlyAccountBalancesProps {
  month: string;
  currency: string;
  accounts: EntityAccount[];
  accountBalances: BudgetMonthlyAccountBalance[];
  upsertMonthlyAccountBalanceAction: (formData: FormData) => Promise<void>;
  removeMonthlyAccountBalanceAction: (accountBalanceId: string) => Promise<void>;
}

const FORM_ID = "save-account-balance-form";

/**
 * Month-end account balance capture in the dense planning-table style with an
 * inline under-table save row and stacked mobile fallback.
 */
export function MonthlyAccountBalances({
  month,
  currency,
  accounts,
  accountBalances,
  upsertMonthlyAccountBalanceAction,
  removeMonthlyAccountBalanceAction,
}: MonthlyAccountBalancesProps) {
  const [pendingDeleteBalance, setPendingDeleteBalance] = useState<BudgetMonthlyAccountBalance | null>(null);
  const totalBalanceCents = useMemo(() => accountBalances.reduce((sum, item) => sum + item.balanceCents, 0), [accountBalances]);
  const accountOptions = useMemo(() => accounts.map((account) => ({ label: account.name, value: account.id })), [accounts]);
  const hasAccounts = accountOptions.length > 0;

  return (
    <PlanningSection
      aside={<p className="text-sm font-medium tabular-nums">{formatCents(totalBalanceCents, currency)}</p>}
      description={`Capture how much is in each account for ${month}. Saving an account again updates its balance.`}
      title="Account balances"
    >
      {accountBalances.length === 0 ? (
        <EmptyState
          className="mt-3 px-4 py-6"
          description="No balances recorded yet. Use the entry row below to record each account's month-end balance."
          icon={<Landmark className="size-5" />}
          title="No account balances yet"
        />
      ) : (
        <>
          <ul className="mt-3 space-y-2 md:hidden">
            {accountBalances.map((item) => (
              <MobileRowCard
                actions={<RowActionsMenu name={`account balance ${item.accountName}`} onDelete={() => setPendingDeleteBalance(item)} />}
                key={item.id}
                lines={[formatCents(item.balanceCents, currency)]}
                note={item.notes}
                title={item.accountName}
              />
            ))}
          </ul>
          <div className="mt-3 hidden md:block">
            <table className="w-full table-fixed text-sm">
              <PlanningTableHead
                columns={[
                  { label: "Account", widthClass: "w-[52%]" },
                  { label: "Balance", widthClass: "w-[34%]" },
                  { label: "Row actions", widthClass: "w-10", align: "right", srOnly: true },
                ]}
              />
              <tbody>
                {accountBalances.map((item) => (
                  <tr className="align-top" key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="break-words font-medium">{item.accountName}</div>
                      {item.notes ? <p className="mt-0.5 break-words text-xs text-foreground/70">{item.notes}</p> : null}
                    </td>
                    <td className="py-2 pr-2 tabular-nums">{formatCents(item.balanceCents, currency)}</td>
                    <td className="w-10 py-2 pr-0">
                      <RowActionsMenu name={`account balance ${item.accountName}`} onDelete={() => setPendingDeleteBalance(item)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <form action={upsertMonthlyAccountBalanceAction} className="hidden" id={FORM_ID}>
        <input name="month" type="hidden" value={month} />
      </form>

      <div className="mt-1 hidden md:block">
        <table className="w-full table-fixed text-sm">
          <tbody>
            <tr className="border-t border-line/50 align-top">
              <td className="w-[52%] px-1 py-1.5">
                <SelectField className={INLINE_SELECT_CLASS} cornerStyle="none" disabled={!hasAccounts} form={FORM_ID} label="Account" labelHidden name="accountId" options={hasAccounts ? accountOptions : [{ label: "Add an account first", value: "" }]} required />
              </td>
              <td className="w-[34%] px-1 py-1.5">
                <CurrencyInputField className={INLINE_INPUT_CLASS} cornerStyle="none" form={FORM_ID} label="Balance" labelHidden name="balance" placeholder="0.00" required step="0.01" />
              </td>
              <td className="w-10 px-1 py-1.5 pr-0">
                <div className="flex justify-end">
                  <Button ariaLabel="Save monthly account balance" disabled={!hasAccounts} form={FORM_ID} iconOnly startIcon={<Save className="size-4" />} type="submit">
                    <span className="sr-only">Save monthly account balance</span>
                  </Button>
                </div>
              </td>
            </tr>
            <tr className="border-b border-line/50">
              <td className="px-1 pb-1.5" colSpan={3}>
                <InputField autoComplete="off" className={`${INLINE_INPUT_CLASS} text-xs`} cornerStyle="none" form={FORM_ID} label="Notes" labelHidden name="notes" placeholder="Notes (optional)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <form action={upsertMonthlyAccountBalanceAction} className="mt-3 grid gap-2 md:hidden">
        <input name="month" type="hidden" value={month} />
        <SelectField label="Account" name="accountId" options={accountOptions} required />
        <CurrencyInputField label="Balance" name="balance" placeholder="0.00" required step="0.01" />
        <InputField autoComplete="off" label="Notes" name="notes" placeholder="Optional" />
        <div className="flex justify-end">
          <Button ariaLabel="Save monthly account balance" disabled={!hasAccounts} startIcon={<Save className="size-4" />} type="submit">
            Save balance
          </Button>
        </div>
      </form>

      {!hasAccounts ? <p className="mt-2 text-xs text-foreground/70">Create an account before capturing balances.</p> : null}

      <ConfirmationModal
        confirmFormAction={pendingDeleteBalance ? removeMonthlyAccountBalanceAction.bind(null, pendingDeleteBalance.id) : undefined}
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Delete account balance"
        description={
          pendingDeleteBalance
            ? `This removes ${pendingDeleteBalance.accountName} from this month.`
            : "This removes this account balance entry."
        }
        onClose={() => setPendingDeleteBalance(null)}
        open={Boolean(pendingDeleteBalance)}
        title="Delete account balance?"
      />
    </PlanningSection>
  );
}
