"use client";

import { Card } from "@/components/ui/card";
import { InputField } from "@/components/ui/field";
import { CreditCardReconciliationList } from "@/components/entity/credit-card-reconciliation-list";
import { MonthlyAccountBalances } from "@/components/entity/monthly-account-balances";
import { MonthlyOneOffExpenseEntries } from "@/components/entity/monthly-one-off-expense-entries";
import { MonthlyUnplannedIncomeSources } from "@/components/entity/monthly-unplanned-income-sources";
import { formatMonthLabel } from "@/lib/budget/monthly";
import type { BudgetMonthlySnapshot, EntityAccount } from "@/lib/domain/types";

interface MonthlyBudgetSnapshotProps {
  month: string;
  currency: string;
  accounts: EntityAccount[];
  snapshot: BudgetMonthlySnapshot | undefined;
  setSnapshotMonthAction: (month: string) => void;
  addUnplannedIncomeSourceAction: (formData: FormData) => Promise<void>;
  removeUnplannedIncomeSourceAction: (unplannedIncomeSourceId: string) => Promise<void>;
  addOneOffExpenseEntryAction: (formData: FormData) => Promise<void>;
  removeOneOffExpenseEntryAction: (oneOffExpenseEntryId: string) => Promise<void>;
  upsertMonthlyAccountBalanceAction: (formData: FormData) => Promise<void>;
  removeMonthlyAccountBalanceAction: (accountBalanceId: string) => Promise<void>;
  upsertCreditCardReconciliationAction: (formData: FormData) => Promise<void>;
  removeCreditCardReconciliationAction: (creditCardReconciliationId: string) => Promise<void>;
}

function formatCurrency(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
}

/**
 * Month-focused report with expected funding needs and reconciliation tools.
 */
export function MonthlyBudgetSnapshot({
  month,
  currency,
  accounts,
  snapshot,
  setSnapshotMonthAction,
  addUnplannedIncomeSourceAction,
  removeUnplannedIncomeSourceAction,
  addOneOffExpenseEntryAction,
  removeOneOffExpenseEntryAction,
  upsertMonthlyAccountBalanceAction,
  removeMonthlyAccountBalanceAction,
  upsertCreditCardReconciliationAction,
  removeCreditCardReconciliationAction,
}: MonthlyBudgetSnapshotProps) {
  if (!snapshot) {
    return (
      <Card title="Monthly Report">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
          <p className="text-sm text-foreground/75">Loading monthly report details...</p>
          <InputField
            label="Month"
            name="snapshotMonth"
            onChange={(event) => setSnapshotMonthAction(event.target.value)}
            type="month"
            value={month}
          />
        </div>
      </Card>
    );
  }

  return (
    <Card title="Monthly Report">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
        <div>
          <p className="text-sm text-foreground/75">
            {formatMonthLabel(month)} report for expected funding needs, actual account balances, and recommended transfers.
          </p>
        </div>
        <InputField
          label="Month"
          name="snapshotMonth"
          onChange={(event) => setSnapshotMonthAction(event.target.value)}
          type="month"
          value={month}
        />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Expected Income</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.expectedIncomeCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Expected Monthly Needed Funds</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.expectedMonthlyFundingNeedCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Expected Monthly Remaining</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.expectedRemainingCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Income Account Balance</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.incomeAccountBalanceCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Credit Card Payoff Need</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.creditCardPayoffNeedCents, currency)}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Total Movement Needed</p>
          <p className="mt-1 text-base font-semibold">{formatCurrency(snapshot.totalMovementNeededCents, currency)}</p>
        </div>
      </div>

      <div className="mt-3 grid gap-2 text-xs text-foreground/75 md:grid-cols-2">
        <p>Expected income context: {formatCurrency(snapshot.expectedIncomeCents, currency)}</p>
        <p>Recorded one-off income: {formatCurrency(snapshot.unplannedIncomeCents, currency)}</p>
        <p>Recorded one-off expenses: {formatCurrency(snapshot.oneOffExpenseCents, currency)}</p>
        <p>Reconciled credit cards: {snapshot.reconciledCardCount}</p>
        <p>Total account balance: {formatCurrency(snapshot.totalAccountBalanceCents, currency)}</p>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface/60 p-4">
        <h4 className="font-serif text-lg">Recommended Movement</h4>
        <p className="mt-1 text-sm text-foreground/75">
          Move {formatCurrency(snapshot.totalMovementNeededCents, currency)} from income into the destination buckets below.
        </p>
        {snapshot.suggestedTransfers.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {snapshot.suggestedTransfers.map((transfer) => (
              <li className="rounded-xl border border-line/70 px-3 py-2" key={transfer.purpose}>
                <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">{transfer.label}</p>
                <p className="mt-1 font-semibold">{formatCurrency(transfer.amountCents, currency)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-foreground/70">No movement needed from the current report inputs.</p>
        )}
      </div>

      <div className="mt-4 grid gap-4">
        <MonthlyAccountBalances
          accountBalances={snapshot.accountBalances}
          accounts={accounts}
          currency={currency}
          month={month}
          removeMonthlyAccountBalanceAction={removeMonthlyAccountBalanceAction}
          upsertMonthlyAccountBalanceAction={upsertMonthlyAccountBalanceAction}
        />

        <MonthlyUnplannedIncomeSources
          accounts={accounts}
          addUnplannedIncomeSourceAction={addUnplannedIncomeSourceAction}
          currency={currency}
          incomeSources={snapshot.unplannedIncomeSources}
          month={month}
          removeUnplannedIncomeSourceAction={removeUnplannedIncomeSourceAction}
        />

        <MonthlyOneOffExpenseEntries
          accounts={accounts}
          addOneOffExpenseEntryAction={addOneOffExpenseEntryAction}
          currency={currency}
          expenseEntries={snapshot.oneOffExpenseEntries}
          month={month}
          removeOneOffExpenseEntryAction={removeOneOffExpenseEntryAction}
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
  );
}
