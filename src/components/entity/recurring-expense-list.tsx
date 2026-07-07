"use client";

import { useMemo, useState } from "react";
import { CirclePlus, ReceiptText, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecurringExpenseModals } from "@/components/entity/recurring-expense-modals";
import {
  formatIncomeCurrency,
  toCadenceLabel,
  toMonthlyCents,
} from "@/components/entity/planned-income-source-format";
import { MobileRowCard, PlanningTableHead, PlanningTotalRow, RowActionsMenu } from "@/components/entity/planning-table";
import {
  RECURRING_EXPENSE_COLUMNS,
  RECURRING_EXPENSE_NAME_INPUT_ID,
  RECURRING_EXPENSE_NAME_INPUT_MOBILE_ID,
} from "@/components/entity/recurring-expense-columns";
import type { BudgetRecurringExpense, EntityAccount } from "@/lib/domain/types";

interface NamedEntityOption {
  id: string;
  name: string;
}

interface RecurringExpenseListProps {
  recurringExpenses: BudgetRecurringExpense[];
  accounts: EntityAccount[];
  expenseCategories: NamedEntityOption[];
  currency: string;
  updateRecurringExpenseAction: (recurringExpenseId: string, formData: FormData) => Promise<void>;
  removeRecurringExpenseAction: (recurringExpenseId: string) => Promise<void>;
}

function AutoPayIndicator({ autoPay }: { autoPay: boolean }) {
  return autoPay ? (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground/85">
      <Zap aria-hidden className="size-3.5 text-accent" />
      Auto-pay
    </span>
  ) : (
    <span className="text-xs text-foreground/60">Manual</span>
  );
}

/**
 * Expected-expense sheet: dense planning table with category, funding account,
 * monthly-normalized amounts, auto-pay indicators, and a monthly total row.
 */
export function RecurringExpenseList({
  recurringExpenses,
  accounts,
  expenseCategories,
  currency,
  updateRecurringExpenseAction,
  removeRecurringExpenseAction,
}: RecurringExpenseListProps) {
  const [editingRecurringExpenseId, setEditingRecurringExpenseId] = useState<string | null>(null);
  const [pendingDeleteExpense, setPendingDeleteExpense] = useState<BudgetRecurringExpense | null>(null);
  const editingRecurringExpense = useMemo(
    () => recurringExpenses.find((item) => item.id === editingRecurringExpenseId) || null,
    [editingRecurringExpenseId, recurringExpenses],
  );
  const totalMonthlyExpenseCents = useMemo(
    () => recurringExpenses.reduce((sum, item) => sum + toMonthlyCents(item.amountCents, item.cadence), 0),
    [recurringExpenses],
  );

  function focusPlannerRow() {
    const desktop = document.getElementById(RECURRING_EXPENSE_NAME_INPUT_ID);
    const target =
      desktop && desktop.getClientRects().length > 0
        ? desktop
        : document.getElementById(RECURRING_EXPENSE_NAME_INPUT_MOBILE_ID);
    (target as HTMLInputElement | null)?.focus();
  }

  async function handleUpdateRecurringExpense(formData: FormData) {
    if (!editingRecurringExpense) {
      throw new Error("Recurring expense not found.");
    }
    await updateRecurringExpenseAction(editingRecurringExpense.id, formData);
    setEditingRecurringExpenseId(null);
  }

  return (
    <>
      {recurringExpenses.length === 0 ? (
        <EmptyState
          action={
            <Button ariaLabel="Add your first expected expense" onClick={focusPlannerRow} startIcon={<CirclePlus className="size-4" />} type="button">
              Add your first expected expense
            </Button>
          }
          className="mt-3"
          description="List the bills you expect — rent, utilities, subscriptions — with the account each one is paid from."
          icon={<ReceiptText className="size-5" />}
          title="No expected expenses yet"
        />
      ) : (
        <>
          <ul className="mt-4 space-y-2 md:hidden">
            {recurringExpenses.map((item) => (
              <MobileRowCard
                actions={
                  <RowActionsMenu
                    name={`recurring expense ${item.name}`}
                    onDelete={() => setPendingDeleteExpense(item)}
                    onEdit={() => setEditingRecurringExpenseId(item.id)}
                  />
                }
                key={item.id}
                lines={[
                  `${item.category || "Uncategorized"} · ${item.paidFromAccount?.name || "Unassigned"}`,
                  `${formatIncomeCurrency(item.amountCents, currency)} · ${toCadenceLabel(item.cadence)}`,
                  `${formatIncomeCurrency(toMonthlyCents(item.amountCents, item.cadence), currency)} monthly · ${item.autoPay ? "Auto-pay" : "Manual"}`,
                ]}
                note={item.notes}
                title={item.name}
              />
            ))}
          </ul>

          <div className="mt-4 hidden md:block">
            <table className="w-full table-fixed text-sm">
              <PlanningTableHead columns={RECURRING_EXPENSE_COLUMNS} />
              <tbody>
                {recurringExpenses.map((item) => (
                  <tr className="align-top" key={item.id}>
                    <td className="py-2 pr-2">
                      <div className="break-words font-medium">{item.name}</div>
                      {item.notes ? <p className="mt-0.5 break-words text-xs text-foreground/70">{item.notes}</p> : null}
                    </td>
                    <td className="py-2 pr-2 text-foreground/85">{item.category || "Uncategorized"}</td>
                    <td className="py-2 pr-2 text-foreground/85">{item.paidFromAccount?.name || "Unassigned"}</td>
                    <td className="py-2 pr-2 tabular-nums">{formatIncomeCurrency(item.amountCents, currency)}</td>
                    <td className="py-2 pr-2">{toCadenceLabel(item.cadence)}</td>
                    <td className="py-2 pr-2 tabular-nums">
                      {formatIncomeCurrency(toMonthlyCents(item.amountCents, item.cadence), currency)}
                    </td>
                    <td className="py-2 pr-2">
                      <AutoPayIndicator autoPay={item.autoPay} />
                    </td>
                    <td className="w-10 py-2 pr-0">
                      <RowActionsMenu
                        name={`recurring expense ${item.name}`}
                        onDelete={() => setPendingDeleteExpense(item)}
                        onEdit={() => setEditingRecurringExpenseId(item.id)}
                      />
                    </td>
                  </tr>
                ))}
                <PlanningTotalRow
                  label="Expected monthly expenses"
                  labelSpan={5}
                  trailingSpan={2}
                  value={formatIncomeCurrency(totalMonthlyExpenseCents, currency)}
                />
              </tbody>
            </table>
          </div>
        </>
      )}

      <RecurringExpenseModals
        accounts={accounts}
        editingRecurringExpense={editingRecurringExpense}
        expenseCategories={expenseCategories}
        onCloseDelete={() => setPendingDeleteExpense(null)}
        onCloseEdit={() => setEditingRecurringExpenseId(null)}
        onSubmitEdit={handleUpdateRecurringExpense}
        pendingDeleteExpense={pendingDeleteExpense}
        removeRecurringExpenseAction={removeRecurringExpenseAction}
      />
    </>
  );
}
