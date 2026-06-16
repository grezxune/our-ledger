"use client";

import { Wallet } from "lucide-react";
import { MonthlyBudgetSnapshot } from "@/components/entity/monthly-budget-snapshot";
import { PlannedIncomeSources } from "@/components/entity/planned-income-sources";
import { RecurringExpenseList } from "@/components/entity/recurring-expense-list";
import { RecurringExpensePlanner } from "@/components/entity/recurring-expense-planner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputField, SelectField } from "@/components/ui/field";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import { groupExpectedExpenseByAccount } from "@/lib/budget/expected-by-account";
import type { AccountPurpose, BudgetMonthlySnapshot, EntityAccount, EntityBudget } from "@/lib/domain/types";

interface NamedEntityOption {
  id: string;
  name: string;
}

interface AccountOption {
  id: string;
  name: string;
  purpose: AccountPurpose;
}

interface EntityBudgetLiveViewProps {
  currency: string;
  mode: "full" | "snapshot";
  snapshotMonth: string;
  budgets: EntityBudget[];
  accounts: EntityAccount[];
  monthlySnapshot: BudgetMonthlySnapshot | undefined;
  institutions: NamedEntityOption[];
  expenseCategories: NamedEntityOption[];
  setSnapshotMonthAction: (month: string) => void;
  createBudgetAction: (formData: FormData) => Promise<void>;
  addIncomeSourceAction: (formData: FormData) => Promise<void>;
  updateIncomeSourceAction: (incomeSourceId: string, formData: FormData) => Promise<void>;
  removeIncomeSourceAction: (incomeSourceId: string) => Promise<void>;
  addRecurringExpenseAction: (formData: FormData) => Promise<void>;
  updateRecurringExpenseAction: (recurringExpenseId: string, formData: FormData) => Promise<void>;
  removeRecurringExpenseAction: (recurringExpenseId: string) => Promise<void>;
  addUnplannedIncomeSourceAction: (formData: FormData) => Promise<void>;
  removeUnplannedIncomeSourceAction: (unplannedIncomeSourceId: string) => Promise<void>;
  addOneOffExpenseEntryAction: (formData: FormData) => Promise<void>;
  removeOneOffExpenseEntryAction: (oneOffExpenseEntryId: string) => Promise<void>;
  upsertMonthlyAccountBalanceAction: (formData: FormData) => Promise<void>;
  removeMonthlyAccountBalanceAction: (accountBalanceId: string) => Promise<void>;
  upsertCreditCardReconciliationAction: (formData: FormData) => Promise<void>;
  removeCreditCardReconciliationAction: (creditCardReconciliationId: string) => Promise<void>;
  createAccountAction: (formData: FormData) => Promise<AccountOption>;
  createInstitutionAction: (formData: FormData) => Promise<NamedEntityOption>;
  createExpenseCategoryAction: (formData: FormData) => Promise<NamedEntityOption>;
}

function formatCurrency(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
}

/**
 * Presentation layer for budget planning backed by live reactive data.
 */
export function EntityBudgetLiveView({
  currency,
  mode,
  snapshotMonth,
  budgets,
  accounts,
  monthlySnapshot,
  institutions,
  expenseCategories,
  setSnapshotMonthAction,
  createBudgetAction,
  addIncomeSourceAction,
  updateIncomeSourceAction,
  removeIncomeSourceAction,
  addRecurringExpenseAction,
  updateRecurringExpenseAction,
  removeRecurringExpenseAction,
  addUnplannedIncomeSourceAction,
  removeUnplannedIncomeSourceAction,
  addOneOffExpenseEntryAction,
  removeOneOffExpenseEntryAction,
  upsertMonthlyAccountBalanceAction,
  removeMonthlyAccountBalanceAction,
  upsertCreditCardReconciliationAction,
  removeCreditCardReconciliationAction,
  createAccountAction,
  createInstitutionAction,
  createExpenseCategoryAction,
}: EntityBudgetLiveViewProps) {
  const activeBudget = budgets.find((budget) => budget.status === "active") || budgets[0] || null;

  if (!activeBudget) {
    return (
      <Card title="Create Budget">
        <form action={createBudgetAction} className="grid gap-3 sm:grid-cols-3">
          <InputField defaultValue="Primary Budget" label="Budget Name" name="name" required />
          <SelectField defaultValue="monthly" label="Budget Period" name="period" options={[...BUDGET_PERIOD_OPTIONS]} />
          <InputField label="Effective Date" name="effectiveDate" required type="date" />
          <div className="sm:col-span-3">
            <Button ariaLabel="Create budget" startIcon={<Wallet className="size-4" />} type="submit">
              Create Budget
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  if (mode === "snapshot") {
    return (
      <MonthlyBudgetSnapshot
        accounts={accounts}
        addOneOffExpenseEntryAction={addOneOffExpenseEntryAction}
        addUnplannedIncomeSourceAction={addUnplannedIncomeSourceAction}
        currency={currency}
        month={snapshotMonth}
        removeMonthlyAccountBalanceAction={removeMonthlyAccountBalanceAction}
        removeOneOffExpenseEntryAction={removeOneOffExpenseEntryAction}
        snapshot={monthlySnapshot}
        removeCreditCardReconciliationAction={removeCreditCardReconciliationAction}
        removeUnplannedIncomeSourceAction={removeUnplannedIncomeSourceAction}
        setSnapshotMonthAction={setSnapshotMonthAction}
        upsertMonthlyAccountBalanceAction={upsertMonthlyAccountBalanceAction}
        upsertCreditCardReconciliationAction={upsertCreditCardReconciliationAction}
      />
    );
  }

  return (
    <>
      <Card title={`${activeBudget.name} (${activeBudget.period})`}>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.1em] text-foreground/70">Projected Income</p>
            <p className="mt-2 text-lg font-semibold">{formatCurrency(activeBudget.summary.projectedIncomeCents, currency)}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.1em] text-foreground/70">Expected Monthly Needed Funds</p>
            <p className="mt-2 text-lg font-semibold">{formatCurrency(activeBudget.summary.expectedMonthlyFundingNeedCents, currency)}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs uppercase tracking-[0.1em] text-foreground/70">Expected Monthly Remaining</p>
            <p className="mt-2 text-lg font-semibold">{formatCurrency(activeBudget.summary.expectedRemainingCents, currency)}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-foreground/75">
          Needed funds normalize planned recurring expenses into the selected {activeBudget.period} cadence; income remains visible for planning context.
        </p>
        <PlannedIncomeSources
          addIncomeSourceAction={addIncomeSourceAction}
          currency={currency}
          incomeSources={activeBudget.incomeSources}
          removeIncomeSourceAction={removeIncomeSourceAction}
          updateIncomeSourceAction={updateIncomeSourceAction}
        />
      </Card>

      {activeBudget.recurringExpenses.length > 0 ? (
        <Card title="Expected Monthly Expense by Account">
          <p className="text-sm text-foreground/75">
            Lump-sum expected spend per paid-from account, normalized to a monthly cadence.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {groupExpectedExpenseByAccount(activeBudget.recurringExpenses).map((account) => (
              <li
                className="flex items-center justify-between rounded-xl border border-line/70 px-3 py-2"
                key={account.accountId ?? "unassigned"}
              >
                <span className="min-w-0 truncate">
                  <span className="font-medium">{account.accountName}</span>
                  <span className="ml-2 text-xs text-foreground/60">
                    {account.itemCount} {account.itemCount === 1 ? "expense" : "expenses"}
                  </span>
                </span>
                <span className="font-semibold">{formatCurrency(account.monthlyCents, currency)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <MonthlyBudgetSnapshot
        accounts={accounts}
        addUnplannedIncomeSourceAction={addUnplannedIncomeSourceAction}
        addOneOffExpenseEntryAction={addOneOffExpenseEntryAction}
        currency={currency}
        month={snapshotMonth}
        removeMonthlyAccountBalanceAction={removeMonthlyAccountBalanceAction}
        removeOneOffExpenseEntryAction={removeOneOffExpenseEntryAction}
        snapshot={monthlySnapshot}
        removeCreditCardReconciliationAction={removeCreditCardReconciliationAction}
        removeUnplannedIncomeSourceAction={removeUnplannedIncomeSourceAction}
        setSnapshotMonthAction={setSnapshotMonthAction}
        upsertMonthlyAccountBalanceAction={upsertMonthlyAccountBalanceAction}
        upsertCreditCardReconciliationAction={upsertCreditCardReconciliationAction}
      />

      <div className="grid gap-5">
        <Card title="Recurring Planned Expenses">
          <RecurringExpenseList
            accounts={accounts}
            currency={currency}
            expenseCategories={expenseCategories}
            recurringExpenses={activeBudget.recurringExpenses}
            removeRecurringExpenseAction={removeRecurringExpenseAction}
            updateRecurringExpenseAction={updateRecurringExpenseAction}
          />
          <RecurringExpensePlanner
            accounts={accounts}
            addRecurringExpenseAction={addRecurringExpenseAction}
            createAccountAction={createAccountAction}
            createExpenseCategoryAction={createExpenseCategoryAction}
            createInstitutionAction={createInstitutionAction}
            entityCurrency={currency}
            expenseCategories={expenseCategories}
            institutions={institutions}
          />
        </Card>
      </div>
    </>
  );
}
