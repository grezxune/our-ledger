"use client";

import { useMemo } from "react";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { remainingTone } from "@/components/entity/budget-variance";
import { PlannedIncomeSources } from "@/components/entity/planned-income-sources";
import { RecurringExpenseList } from "@/components/entity/recurring-expense-list";
import { RecurringExpensePlanner } from "@/components/entity/recurring-expense-planner";
import type { AccountOption, NamedOption } from "@/components/entity/use-expense-planner-options";
import { groupExpectedExpenseByAccount } from "@/lib/budget/expected-by-account";
import { calculateBudgetSummary } from "@/lib/budget/math";
import { formatCents } from "@/lib/format/currency";
import type { EntityAccount, EntityBudget } from "@/lib/domain/types";

interface BudgetPlanViewProps {
  currency: string;
  isLoading: boolean;
  activeBudget: EntityBudget | null;
  accounts: EntityAccount[];
  institutions: NamedOption[];
  expenseCategories: NamedOption[];
  startPlanningAction: () => Promise<void>;
  addIncomeSourceAction: (formData: FormData) => Promise<void>;
  updateIncomeSourceAction: (incomeSourceId: string, formData: FormData) => Promise<void>;
  removeIncomeSourceAction: (incomeSourceId: string) => Promise<void>;
  addRecurringExpenseAction: (formData: FormData) => Promise<void>;
  updateRecurringExpenseAction: (recurringExpenseId: string, formData: FormData) => Promise<void>;
  removeRecurringExpenseAction: (recurringExpenseId: string) => Promise<void>;
  createAccountAction: (formData: FormData) => Promise<AccountOption>;
  createInstitutionAction: (formData: FormData) => Promise<NamedOption>;
  createExpenseCategoryAction: (formData: FormData) => Promise<NamedOption>;
}

/**
 * "Plan" experience for an entity: expected monthly summary stats, entity-level
 * income sources, and the expected expense sheet. The single working budget is
 * an implementation detail hidden from users.
 */
export function BudgetPlanView({
  currency,
  isLoading,
  activeBudget,
  accounts,
  institutions,
  expenseCategories,
  startPlanningAction,
  addIncomeSourceAction,
  updateIncomeSourceAction,
  removeIncomeSourceAction,
  addRecurringExpenseAction,
  updateRecurringExpenseAction,
  removeRecurringExpenseAction,
  createAccountAction,
  createInstitutionAction,
  createExpenseCategoryAction,
}: BudgetPlanViewProps) {
  const monthlySummary = useMemo(() => {
    if (!activeBudget) return null;
    return calculateBudgetSummary({
      period: "monthly",
      incomes: activeBudget.incomeSources.map((item) => ({ amountCents: item.amountCents, cadence: item.cadence })),
      expenses: activeBudget.recurringExpenses.map((item) => ({ amountCents: item.amountCents, cadence: item.cadence })),
    });
  }, [activeBudget]);

  if (isLoading) {
    return (
      <Card>
        <p className="text-sm text-foreground/75">Loading your plan…</p>
      </Card>
    );
  }

  if (!activeBudget || !monthlySummary) {
    return (
      <EmptyState
        action={
          <form action={startPlanningAction}>
            <Button ariaLabel="Start planning income and expenses" startIcon={<Wallet className="size-4" />} type="submit">
              Start planning
            </Button>
          </form>
        }
        description="Set up income sources and an expected expense sheet for this entity. One click — no forms to fill in."
        icon={<Wallet className="size-5" />}
        title="Start planning"
      />
    );
  }

  const remainingCents = monthlySummary.expectedRemainingCents;
  const expenseByAccount = groupExpectedExpenseByAccount(activeBudget.recurringExpenses);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Expected monthly income" value={formatCents(monthlySummary.projectedIncomeCents, currency)} />
        <StatCard label="Expected monthly expenses" value={formatCents(monthlySummary.projectedExpenseCents, currency)} />
        <StatCard
          delta={{ text: remainingCents >= 0 ? "Surplus" : "Shortfall", tone: remainingTone(remainingCents) }}
          label="Expected remaining"
          value={formatCents(remainingCents, currency)}
        />
      </div>

      <Card>
        <PlannedIncomeSources
          addIncomeSourceAction={addIncomeSourceAction}
          currency={currency}
          incomeSources={activeBudget.incomeSources}
          removeIncomeSourceAction={removeIncomeSourceAction}
          updateIncomeSourceAction={updateIncomeSourceAction}
        />
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight">Expected expenses</h3>
          <p className="text-sm text-foreground/75">
            {activeBudget.recurringExpenses.length}{" "}
            {activeBudget.recurringExpenses.length === 1 ? "expense" : "expenses"}
          </p>
        </div>
        <p className="mt-1 text-sm text-foreground/75">
          The bills you expect on repeat — with the category and the account each one is paid from.
        </p>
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

      {expenseByAccount.length > 0 ? (
        <Card title="Expected monthly spend by account">
          <p className="text-sm text-foreground/75">
            Lump-sum expected spend per paid-from account, normalized to a monthly cadence.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {expenseByAccount.map((account) => (
              <li
                className="flex items-center justify-between rounded-xl border border-line px-3 py-2"
                key={account.accountId ?? "unassigned"}
              >
                <span className="min-w-0 truncate">
                  <span className="font-medium">{account.accountName}</span>
                  <span className="ml-2 text-xs text-foreground/60">
                    {account.itemCount} {account.itemCount === 1 ? "expense" : "expenses"}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatCents(account.monthlyCents, currency)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
