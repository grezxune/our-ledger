"use client";

import { ArrowRightLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CreditCardReconciliationList } from "@/components/entity/credit-card-reconciliation-list";
import { MonthlyAccountBalances } from "@/components/entity/monthly-account-balances";
import { MonthlyOneOffExpenseEntries } from "@/components/entity/monthly-one-off-expense-entries";
import { MonthlyUnplannedIncomeSources } from "@/components/entity/monthly-unplanned-income-sources";
import { formatMonthLabel } from "@/lib/budget/monthly";
import { formatCents } from "@/lib/format/currency";
import type { BudgetMonthlySnapshot, EntityAccount } from "@/lib/domain/types";

interface MonthlyBudgetSnapshotProps {
  month: string;
  currency: string;
  accounts: EntityAccount[];
  snapshot: BudgetMonthlySnapshot;
  addUnplannedIncomeSourceAction: (formData: FormData) => Promise<void>;
  removeUnplannedIncomeSourceAction: (unplannedIncomeSourceId: string) => Promise<void>;
  addOneOffExpenseEntryAction: (formData: FormData) => Promise<void>;
  removeOneOffExpenseEntryAction: (oneOffExpenseEntryId: string) => Promise<void>;
  upsertMonthlyAccountBalanceAction: (formData: FormData) => Promise<void>;
  removeMonthlyAccountBalanceAction: (accountBalanceId: string) => Promise<void>;
  upsertCreditCardReconciliationAction: (formData: FormData) => Promise<void>;
  removeCreditCardReconciliationAction: (creditCardReconciliationId: string) => Promise<void>;
}

/**
 * Close-the-month workspace: recommended funds movement plus the manual
 * actuals capture sections (balances, one-offs, unplanned income, cards).
 */
export function MonthlyBudgetSnapshot({
  month,
  currency,
  accounts,
  snapshot,
  addUnplannedIncomeSourceAction,
  removeUnplannedIncomeSourceAction,
  addOneOffExpenseEntryAction,
  removeOneOffExpenseEntryAction,
  upsertMonthlyAccountBalanceAction,
  removeMonthlyAccountBalanceAction,
  upsertCreditCardReconciliationAction,
  removeCreditCardReconciliationAction,
}: MonthlyBudgetSnapshotProps) {
  const contextFigures = [
    { label: "Income account balance", value: snapshot.incomeAccountBalanceCents },
    { label: "Total account balance", value: snapshot.totalAccountBalanceCents },
    { label: "Credit card payoff need", value: snapshot.creditCardPayoffNeedCents },
    { label: "Total movement needed", value: snapshot.totalMovementNeededCents },
  ];

  return (
    <>
      <Card title="Recommended movement">
        <p className="text-sm text-foreground/75">
          Move {formatCents(snapshot.totalMovementNeededCents, currency)} from income into the destination buckets below to
          cover {formatMonthLabel(month)}.
        </p>
        {snapshot.suggestedTransfers.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {snapshot.suggestedTransfers.map((transfer) => (
              <li className="rounded-xl border border-line/70 px-3 py-2" key={transfer.purpose}>
                <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">{transfer.label}</p>
                <p className="mt-1 font-semibold tabular-nums">{formatCents(transfer.amountCents, currency)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="mt-3 px-4 py-6"
            description="Record account balances and card reconciliations below to see where funds should move."
            icon={<ArrowRightLeft className="size-5" />}
            title="No movement needed"
          />
        )}
        <div className="mt-3 grid gap-2 text-xs text-foreground/75 sm:grid-cols-2 lg:grid-cols-4">
          {contextFigures.map((figure) => (
            <p key={figure.label}>
              {figure.label}: <span className="font-medium tabular-nums">{formatCents(figure.value, currency)}</span>
            </p>
          ))}
        </div>
      </Card>

      <Card title="Record actuals">
        <p className="text-sm text-foreground/75">
          Record what actually happened this month — account balances, one-off spending, extra income, and card payoffs.
          Everything here feeds the plan-vs-actual comparison above.
        </p>
        <div className="mt-4 grid gap-4">
          <MonthlyAccountBalances
            accountBalances={snapshot.accountBalances}
            accounts={accounts}
            currency={currency}
            month={month}
            removeMonthlyAccountBalanceAction={removeMonthlyAccountBalanceAction}
            upsertMonthlyAccountBalanceAction={upsertMonthlyAccountBalanceAction}
          />
          <MonthlyOneOffExpenseEntries
            accounts={accounts}
            addOneOffExpenseEntryAction={addOneOffExpenseEntryAction}
            currency={currency}
            expenseEntries={snapshot.oneOffExpenseEntries}
            month={month}
            removeOneOffExpenseEntryAction={removeOneOffExpenseEntryAction}
          />
          <MonthlyUnplannedIncomeSources
            accounts={accounts}
            addUnplannedIncomeSourceAction={addUnplannedIncomeSourceAction}
            currency={currency}
            incomeSources={snapshot.unplannedIncomeSources}
            month={month}
            removeUnplannedIncomeSourceAction={removeUnplannedIncomeSourceAction}
          />
          <CreditCardReconciliationList
            accounts={accounts}
            currency={currency}
            month={month}
            reconciliations={snapshot.creditCardReconciliations}
            removeCreditCardReconciliationAction={removeCreditCardReconciliationAction}
            upsertCreditCardReconciliationAction={upsertCreditCardReconciliationAction}
          />
        </div>
      </Card>
    </>
  );
}
