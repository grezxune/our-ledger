"use client";

import Link from "next/link";
import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { VarianceBar } from "@/components/ui/variance-bar";
import { varianceChip } from "@/components/entity/budget-variance";
import { MonthNavigator } from "@/components/entity/month-navigator";
import { MonthlyBudgetSnapshot } from "@/components/entity/monthly-budget-snapshot";
import { formatMonthLabel } from "@/lib/budget/monthly";
import { formatCents } from "@/lib/format/currency";
import type { BudgetMonthlySnapshot, EntityAccount } from "@/lib/domain/types";

interface MonthlyReportViewProps {
  entityId: string;
  currency: string;
  month: string;
  isLoading: boolean;
  hasActiveBudget: boolean;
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

/**
 * "Close the month" report: month navigation, actual-vs-plan summary stats,
 * variance bars, and the manual actuals capture workspace.
 */
export function MonthlyReportView({
  entityId,
  currency,
  month,
  isLoading,
  hasActiveBudget,
  accounts,
  snapshot,
  setSnapshotMonthAction,
  ...actualsActions
}: MonthlyReportViewProps) {
  if (isLoading) {
    return (
      <Card>
        <p className="text-sm text-foreground/75">Loading the monthly report…</p>
      </Card>
    );
  }

  if (!hasActiveBudget) {
    return (
      <EmptyState
        action={
          <Button ariaLabel="Go to the budget page to start planning" asChild>
            <Link href={`/entity/${entityId}/budget`}>Start planning</Link>
          </Button>
        }
        description="Set up your income sources and expected expenses first — the monthly report compares actuals against that plan."
        icon={<CalendarRange className="size-5" />}
        title="Plan before you report"
      />
    );
  }

  return (
    <>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Monthly report</h2>
            <p className="mt-1 text-sm text-foreground/75">
              How {formatMonthLabel(month)} compares to your plan.
            </p>
          </div>
          <MonthNavigator month={month} onMonthChange={setSnapshotMonthAction} />
        </div>
      </Card>

      {!snapshot ? (
        <Card>
          <p className="text-sm text-foreground/75">Loading the {formatMonthLabel(month)} report…</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              delta={varianceChip(snapshot.incomeVarianceCents, true, currency)}
              hint={`Expected ${formatCents(snapshot.expectedIncomeCents, currency)}`}
              label="Actual income"
              value={formatCents(snapshot.actualIncomeCents, currency)}
            />
            <StatCard
              delta={varianceChip(snapshot.expenseVarianceCents, false, currency)}
              hint={`Expected ${formatCents(snapshot.expectedExpenseCents, currency)}`}
              label="Actual spending"
              value={formatCents(snapshot.actualExpenseCents, currency)}
            />
            <StatCard
              delta={varianceChip(snapshot.remainingVarianceCents, true, currency)}
              hint={`Expected ${formatCents(snapshot.expectedRemainingCents, currency)}`}
              label="Actual remaining"
              value={formatCents(snapshot.actualRemainingCents, currency)}
            />
          </div>

          <Card title="Plan vs actual">
            <div className="grid gap-5">
              <VarianceBar
                actualCents={snapshot.actualIncomeCents}
                currency={currency}
                expectedCents={snapshot.expectedIncomeCents}
                higherIsBetter
                label="Income"
              />
              <VarianceBar
                actualCents={snapshot.actualExpenseCents}
                currency={currency}
                expectedCents={snapshot.expectedExpenseCents}
                label="Spending"
              />
              <VarianceBar
                actualCents={snapshot.actualRemainingCents}
                currency={currency}
                expectedCents={snapshot.expectedRemainingCents}
                higherIsBetter
                label="Remaining"
              />
            </div>
          </Card>

          <MonthlyBudgetSnapshot
            accounts={accounts}
            currency={currency}
            month={month}
            snapshot={snapshot}
            {...actualsActions}
          />
        </>
      )}
    </>
  );
}
