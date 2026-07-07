"use client";

import { useMemo, useState } from "react";
import { CirclePlus, PiggyBank, Trash2 } from "lucide-react";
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
import type { BudgetUnplannedIncomeSource, EntityAccount } from "@/lib/domain/types";

interface MonthlyUnplannedIncomeSourcesProps {
  month: string;
  currency: string;
  accounts: EntityAccount[];
  incomeSources: BudgetUnplannedIncomeSource[];
  addUnplannedIncomeSourceAction: (formData: FormData) => Promise<void>;
  removeUnplannedIncomeSourceAction: (unplannedIncomeSourceId: string) => Promise<void>;
}

const FORM_ID = "add-unplanned-income-form";

/**
 * Month-scoped unplanned income capture in the dense planning-table style:
 * compact rows plus an inline under-table entry row with mobile fallback.
 */
export function MonthlyUnplannedIncomeSources({
  month,
  currency,
  accounts,
  incomeSources,
  addUnplannedIncomeSourceAction,
  removeUnplannedIncomeSourceAction,
}: MonthlyUnplannedIncomeSourcesProps) {
  const [pendingDeleteSource, setPendingDeleteSource] = useState<BudgetUnplannedIncomeSource | null>(null);
  const totalCents = useMemo(() => incomeSources.reduce((sum, item) => sum + item.amountCents, 0), [incomeSources]);
  const accountOptions = useMemo(() => accounts.map((account) => ({ label: account.name, value: account.id })), [accounts]);
  const hasAccounts = accountOptions.length > 0;

  return (
    <PlanningSection
      aside={<p className="text-sm font-medium tabular-nums">{formatCents(totalCents, currency)}</p>}
      description={`One-off money that arrived outside the plan — refunds, gifts, bonuses — applied to ${month}.`}
      title="Unplanned income"
    >
      {incomeSources.length === 0 ? (
        <EmptyState
          className="mt-3 px-4 py-6"
          description="Nothing recorded yet. Use the entry row below to add income that was not planned."
          icon={<PiggyBank className="size-5" />}
          title="No unplanned income yet"
        />
      ) : (
        <>
          <ul className="mt-3 space-y-2 md:hidden">
            {incomeSources.map((item) => (
              <MobileRowCard
                actions={<RowActionsMenu name={`unplanned income ${item.name}`} onDelete={() => setPendingDeleteSource(item)} />}
                key={item.id}
                lines={[item.accountName || "Unassigned account", formatCents(item.amountCents, currency)]}
                note={item.notes}
                title={item.name}
              />
            ))}
          </ul>
          <div className="mt-3 hidden md:block">
            <table className="w-full table-fixed text-sm">
              <PlanningTableHead
                columns={[
                  { label: "Source", widthClass: "w-[36%]" },
                  { label: "Account", widthClass: "w-[28%]" },
                  { label: "Amount", widthClass: "w-[22%]" },
                  { label: "Row actions", widthClass: "w-10", align: "right", srOnly: true },
                ]}
              />
              <tbody>
                {incomeSources.map((item) => (
                  <tr className="align-top" key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="break-words font-medium">{item.name}</div>
                      {item.notes ? <p className="mt-0.5 break-words text-xs text-foreground/70">{item.notes}</p> : null}
                    </td>
                    <td className="py-2 pr-2 text-foreground/85">{item.accountName || "Unassigned account"}</td>
                    <td className="py-2 pr-2 tabular-nums">{formatCents(item.amountCents, currency)}</td>
                    <td className="w-10 py-2 pr-0">
                      <RowActionsMenu name={`unplanned income ${item.name}`} onDelete={() => setPendingDeleteSource(item)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <form action={addUnplannedIncomeSourceAction} className="hidden" id={FORM_ID}>
        <input name="month" type="hidden" value={month} />
      </form>

      <div className="mt-1 hidden md:block">
        <table className="w-full table-fixed text-sm">
          <tbody>
            <tr className="border-t border-line/50 align-top">
              <td className="w-[36%] px-1 py-1.5">
                <InputField autoComplete="off" className={INLINE_INPUT_CLASS} cornerStyle="none" form={FORM_ID} label="Income source" labelHidden name="name" placeholder="Tax refund" required />
              </td>
              <td className="w-[28%] px-1 py-1.5">
                <SelectField className={INLINE_SELECT_CLASS} cornerStyle="none" disabled={!hasAccounts} form={FORM_ID} label="Account" labelHidden name="accountId" options={hasAccounts ? accountOptions : [{ label: "Add an account first", value: "" }]} required />
              </td>
              <td className="w-[22%] px-1 py-1.5">
                <CurrencyInputField className={INLINE_INPUT_CLASS} cornerStyle="none" form={FORM_ID} label="Amount" labelHidden min="0.01" name="amount" placeholder="0.00" required step="0.01" />
              </td>
              <td className="w-10 px-1 py-1.5 pr-0">
                <div className="flex justify-end">
                  <Button ariaLabel="Add unplanned income source" disabled={!hasAccounts} form={FORM_ID} iconOnly startIcon={<CirclePlus className="size-4" />} type="submit">
                    <span className="sr-only">Add unplanned income source</span>
                  </Button>
                </div>
              </td>
            </tr>
            <tr className="border-b border-line/50">
              <td className="px-1 pb-1.5" colSpan={4}>
                <InputField autoComplete="off" className={`${INLINE_INPUT_CLASS} text-xs`} cornerStyle="none" form={FORM_ID} label="Notes" labelHidden name="notes" placeholder="Notes (optional)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <form action={addUnplannedIncomeSourceAction} className="mt-3 grid gap-2 md:hidden">
        <input name="month" type="hidden" value={month} />
        <SelectField label="Account" name="accountId" options={accountOptions} required />
        <InputField autoComplete="off" label="Income source" name="name" placeholder="Tax refund" required />
        <CurrencyInputField label="Amount" min="0.01" name="amount" placeholder="0.00" required step="0.01" />
        <InputField autoComplete="off" label="Notes" name="notes" placeholder="Optional" />
        <div className="flex justify-end">
          <Button ariaLabel="Add unplanned income source" disabled={!hasAccounts} startIcon={<CirclePlus className="size-4" />} type="submit">
            Add income
          </Button>
        </div>
      </form>

      {!hasAccounts ? <p className="mt-2 text-xs text-foreground/70">Create an account before adding one-off income entries.</p> : null}

      <ConfirmationModal
        confirmFormAction={pendingDeleteSource ? removeUnplannedIncomeSourceAction.bind(null, pendingDeleteSource.id) : undefined}
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Delete unplanned income"
        description={
          pendingDeleteSource
            ? `This removes "${pendingDeleteSource.name}" from this month.`
            : "This removes this income source from this month."
        }
        onClose={() => setPendingDeleteSource(null)}
        open={Boolean(pendingDeleteSource)}
        title="Delete unplanned income?"
      />
    </PlanningSection>
  );
}
