"use client";

import { useMemo, useState } from "react";
import { CreditCard, Save, Trash2 } from "lucide-react";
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
import type { BudgetCreditCardReconciliation, EntityAccount } from "@/lib/domain/types";

interface CreditCardReconciliationListProps {
  month: string;
  currency: string;
  accounts: EntityAccount[];
  reconciliations: BudgetCreditCardReconciliation[];
  upsertCreditCardReconciliationAction: (formData: FormData) => Promise<void>;
  removeCreditCardReconciliationAction: (creditCardReconciliationId: string) => Promise<void>;
}

const FORM_ID = "save-credit-reconciliation-form";

function PayoffNeeded({ gapCents, currency }: { gapCents: number; currency: string }) {
  if (gapCents > 0) {
    return <span className="text-xs font-medium text-warning">Move {formatCents(gapCents, currency)}</span>;
  }
  return <span className="text-xs font-medium text-positive">Covered</span>;
}

/**
 * Monthly credit-card reconciliation in the dense planning-table style:
 * statement vs reserved payoff per card with an inline under-table save row.
 */
export function CreditCardReconciliationList({
  month,
  currency,
  accounts,
  reconciliations,
  upsertCreditCardReconciliationAction,
  removeCreditCardReconciliationAction,
}: CreditCardReconciliationListProps) {
  const [pendingDeleteReconciliation, setPendingDeleteReconciliation] = useState<BudgetCreditCardReconciliation | null>(null);
  const accountOptions = useMemo(
    () =>
      accounts
        .filter((account) => account.purpose === "credit_card")
        .map((account) => ({ label: account.name, value: account.id })),
    [accounts],
  );
  const hasCards = accountOptions.length > 0;

  return (
    <PlanningSection
      aside={<p className="text-xs text-foreground/70">{reconciliations.length} reconciled</p>}
      description={`Enter each card's balance and the amount already reserved for payoff for ${month}.`}
      title="Credit card reconciliation"
    >
      {reconciliations.length === 0 ? (
        <EmptyState
          className="mt-3 px-4 py-6"
          description="No cards reconciled yet. Use the entry row below to compare card balances against reserved payoff funds."
          icon={<CreditCard className="size-5" />}
          title="No reconciliations yet"
        />
      ) : (
        <>
          <ul className="mt-3 space-y-2 md:hidden">
            {reconciliations.map((item) => (
              <MobileRowCard
                actions={<RowActionsMenu name={`reconciliation ${item.accountName}`} onDelete={() => setPendingDeleteReconciliation(item)} />}
                key={item.id}
                lines={[
                  `Card balance ${formatCents(item.statementBalanceCents, currency)}`,
                  `Reserved payoff ${formatCents(item.ledgerBalanceCents, currency)}`,
                  item.reconciliationGapCents > 0
                    ? `Payoff needed: ${formatCents(item.reconciliationGapCents, currency)}`
                    : "Payoff covered",
                ]}
                note={item.notes}
                title={item.accountName}
              />
            ))}
          </ul>
          <div className="mt-3 hidden md:block">
            <table className="w-full table-fixed text-sm">
              <PlanningTableHead
                columns={[
                  { label: "Card", widthClass: "w-[30%]" },
                  { label: "Card balance", widthClass: "w-[19%]" },
                  { label: "Reserved payoff", widthClass: "w-[19%]" },
                  { label: "Payoff needed", widthClass: "w-[18%]" },
                  { label: "Row actions", widthClass: "w-10", align: "right", srOnly: true },
                ]}
              />
              <tbody>
                {reconciliations.map((item) => (
                  <tr className="align-top" key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="break-words font-medium">{item.accountName}</div>
                      {item.notes ? <p className="mt-0.5 break-words text-xs text-foreground/70">{item.notes}</p> : null}
                    </td>
                    <td className="py-2 pr-2 tabular-nums">{formatCents(item.statementBalanceCents, currency)}</td>
                    <td className="py-2 pr-2 tabular-nums">{formatCents(item.ledgerBalanceCents, currency)}</td>
                    <td className="py-2 pr-2">
                      <PayoffNeeded currency={currency} gapCents={item.reconciliationGapCents} />
                    </td>
                    <td className="w-10 py-2 pr-0">
                      <RowActionsMenu name={`reconciliation ${item.accountName}`} onDelete={() => setPendingDeleteReconciliation(item)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <form action={upsertCreditCardReconciliationAction} className="hidden" id={FORM_ID}>
        <input name="month" type="hidden" value={month} />
      </form>

      <div className="mt-1 hidden md:block">
        <table className="w-full table-fixed text-sm">
          <tbody>
            <tr className="border-t border-line/50 align-top">
              <td className="w-[30%] px-1 py-1.5">
                <SelectField className={INLINE_SELECT_CLASS} cornerStyle="none" disabled={!hasCards} form={FORM_ID} label="Card account" labelHidden name="accountId" options={hasCards ? accountOptions : [{ label: "Add a credit card first", value: "" }]} required />
              </td>
              <td className="w-[19%] px-1 py-1.5">
                <CurrencyInputField className={INLINE_INPUT_CLASS} cornerStyle="none" form={FORM_ID} label="Card balance" labelHidden min="0" name="statementBalance" placeholder="0.00" required step="0.01" />
              </td>
              <td className="w-[19%] px-1 py-1.5">
                <CurrencyInputField className={INLINE_INPUT_CLASS} cornerStyle="none" form={FORM_ID} label="Reserved payoff" labelHidden min="0" name="ledgerBalance" placeholder="0.00" required step="0.01" />
              </td>
              <td className="w-[18%] px-1 py-1.5" />
              <td className="w-10 px-1 py-1.5 pr-0">
                <div className="flex justify-end">
                  <Button ariaLabel="Save credit card reconciliation" disabled={!hasCards} form={FORM_ID} iconOnly startIcon={<Save className="size-4" />} type="submit">
                    <span className="sr-only">Save credit card reconciliation</span>
                  </Button>
                </div>
              </td>
            </tr>
            <tr className="border-b border-line/50">
              <td className="px-1 pb-1.5" colSpan={5}>
                <InputField autoComplete="off" className={`${INLINE_INPUT_CLASS} text-xs`} cornerStyle="none" form={FORM_ID} label="Notes" labelHidden name="notes" placeholder="Notes (optional)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <form action={upsertCreditCardReconciliationAction} className="mt-3 grid gap-2 md:hidden">
        <input name="month" type="hidden" value={month} />
        <SelectField label="Card account" name="accountId" options={accountOptions} required />
        <CurrencyInputField label="Card balance" min="0" name="statementBalance" placeholder="0.00" required step="0.01" />
        <CurrencyInputField label="Reserved payoff" min="0" name="ledgerBalance" placeholder="0.00" required step="0.01" />
        <InputField autoComplete="off" label="Notes" name="notes" placeholder="Optional" />
        <div className="flex justify-end">
          <Button ariaLabel="Save credit card reconciliation" disabled={!hasCards} startIcon={<Save className="size-4" />} type="submit">
            Save reconciliation
          </Button>
        </div>
      </form>

      {!hasCards ? <p className="mt-2 text-xs text-foreground/70">Create a credit card account before saving reconciliation entries.</p> : null}

      <ConfirmationModal
        confirmFormAction={
          pendingDeleteReconciliation ? removeCreditCardReconciliationAction.bind(null, pendingDeleteReconciliation.id) : undefined
        }
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Delete reconciliation"
        description={
          pendingDeleteReconciliation
            ? `This removes ${pendingDeleteReconciliation.accountName} for ${month}.`
            : "This removes this reconciliation entry."
        }
        onClose={() => setPendingDeleteReconciliation(null)}
        open={Boolean(pendingDeleteReconciliation)}
        title="Delete reconciliation?"
      />
    </PlanningSection>
  );
}
