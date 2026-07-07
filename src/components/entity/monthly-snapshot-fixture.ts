import type { BudgetMonthlySnapshot, EntityAccount } from "@/lib/domain/types";

/**
 * Shared test fixture: entity accounts used by monthly report tests.
 */
export const FIXTURE_ACCOUNTS: EntityAccount[] = [
  {
    id: "account_1",
    entityId: "entity_1",
    name: "Visa",
    currency: "USD",
    purpose: "credit_card",
    createdAt: "2026-03-01T00:00:00.000Z",
    updatedAt: "2026-03-01T00:00:00.000Z",
  },
  {
    id: "account_2",
    entityId: "entity_1",
    name: "Income Checking",
    currency: "USD",
    purpose: "income",
    createdAt: "2026-03-01T00:00:00.000Z",
    updatedAt: "2026-03-01T00:00:00.000Z",
  },
];

/**
 * Shared test fixture: a fully populated March 2026 monthly snapshot.
 */
export const FIXTURE_SNAPSHOT: BudgetMonthlySnapshot = {
  month: "2026-03",
  expectedIncomeCents: 500000,
  expectedExpenseCents: 300000,
  expectedRemainingCents: 200000,
  actualIncomeCents: 540000,
  actualExpenseCents: 320000,
  actualRemainingCents: 220000,
  incomeVarianceCents: 40000,
  expenseVarianceCents: 20000,
  remainingVarianceCents: 20000,
  unplannedIncomeCents: 50000,
  oneOffExpenseCents: 15000,
  unplannedIncomeSources: [
    {
      id: "unplanned_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      month: "2026-03",
      accountId: "account_1",
      accountName: "Visa",
      name: "Tax refund",
      amountCents: 50000,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-01T00:00:00.000Z",
    },
  ],
  oneOffExpenseEntries: [
    {
      id: "oneoff_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      month: "2026-03",
      accountId: "account_1",
      accountName: "Visa",
      name: "Car repair",
      amountCents: 15000,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-01T00:00:00.000Z",
    },
  ],
  accountBalances: [
    {
      id: "balance_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      month: "2026-03",
      accountId: "account_1",
      accountName: "Visa",
      balanceCents: 120000,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-01T00:00:00.000Z",
    },
  ],
  creditCardReconciliations: [
    {
      id: "recon_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      month: "2026-03",
      accountId: "account_1",
      accountName: "Visa",
      statementBalanceCents: 120000,
      ledgerBalanceCents: 110000,
      reconciliationGapCents: 10000,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-01T00:00:00.000Z",
    },
  ],
  reconciledCardCount: 1,
  totalReconciliationGapCents: 10000,
  totalAccountBalanceCents: 120000,
  expectedMonthlyFundingNeedCents: 300000,
  creditCardPayoffNeedCents: 10000,
  incomeAccountBalanceCents: 120000,
  totalMovementNeededCents: 310000,
  suggestedTransfers: [
    { purpose: "expense_funding", label: "Expense funding accounts", amountCents: 300000 },
    { purpose: "payoff_reserve", label: "Payoff reserve accounts", amountCents: 10000 },
  ],
};
