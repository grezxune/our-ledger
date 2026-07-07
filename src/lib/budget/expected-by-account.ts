import { normalizeBudgetAmountCents } from "@/lib/budget/math";
import type { AccountPurpose, BudgetPeriod } from "@/lib/domain/types";

export interface ExpectedExpenseInput {
  amountCents: number;
  cadence: BudgetPeriod;
  paidFromAccount?: {
    id: string;
    name: string;
    purpose: AccountPurpose;
  };
}

export interface AccountExpectedExpense {
  accountId: string | null;
  accountName: string;
  monthlyCents: number;
  itemCount: number;
}

const UNASSIGNED_KEY = "__unassigned__";

/**
 * Groups recurring planned expenses by their paid-from account and returns the
 * expected monthly lump sum per account (mirrors the spreadsheet's per-account total).
 */
export function groupExpectedExpenseByAccount(
  expenses: ExpectedExpenseInput[],
): AccountExpectedExpense[] {
  const totals = new Map<string, AccountExpectedExpense>();

  for (const expense of expenses) {
    const account = expense.paidFromAccount;
    const key = account?.id ?? UNASSIGNED_KEY;
    const monthly = normalizeBudgetAmountCents(expense.amountCents, expense.cadence, "monthly");
    const existing = totals.get(key);
    if (existing) {
      existing.monthlyCents += monthly;
      existing.itemCount += 1;
    } else {
      totals.set(key, {
        accountId: account?.id ?? null,
        accountName: account?.name ?? "Unassigned",
        monthlyCents: monthly,
        itemCount: 1,
      });
    }
  }

  return [...totals.values()].sort((left, right) => right.monthlyCents - left.monthlyCents);
}
