import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BudgetPlanView } from "@/components/entity/budget-plan-view";
import type { EntityBudget } from "@/lib/domain/types";

const noopActions = {
  startPlanningAction: async () => {},
  addIncomeSourceAction: async () => {},
  updateIncomeSourceAction: async () => {},
  removeIncomeSourceAction: async () => {},
  addRecurringExpenseAction: async () => {},
  updateRecurringExpenseAction: async () => {},
  removeRecurringExpenseAction: async () => {},
  createAccountAction: async () => ({ id: "acct_1", name: "Checking", purpose: "expense_funding" as const }),
  createInstitutionAction: async () => ({ id: "inst_1", name: "Bank" }),
  createExpenseCategoryAction: async () => ({ id: "cat_1", name: "Housing" }),
};

const activeBudget: EntityBudget = {
  id: "budget_1",
  entityId: "entity_1",
  name: "Our Home budget",
  period: "monthly",
  effectiveDate: "2026-01-01",
  status: "active",
  summary: {
    projectedIncomeCents: 850000,
    projectedExpenseCents: 240000,
    expectedMonthlyFundingNeedCents: 240000,
    expectedRemainingCents: 610000,
  },
  incomeSources: [
    {
      id: "income_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      name: "Salary",
      amountCents: 850000,
      cadence: "monthly",
      notes: "Primary paycheck",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  recurringExpenses: [
    {
      id: "expense_1",
      budgetId: "budget_1",
      entityId: "entity_1",
      name: "Rent",
      accountId: "account_1",
      categoryId: "category_1",
      amountCents: 240000,
      cadence: "monthly",
      autoPay: true,
      category: "Housing",
      paidFromAccount: { id: "account_1", name: "Main Checking", purpose: "expense_funding" },
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("budget plan view", () => {
  it("renders a one-click start-planning empty state for entities without a budget", () => {
    const html = renderToStaticMarkup(
      <BudgetPlanView
        accounts={[]}
        activeBudget={null}
        currency="USD"
        expenseCategories={[]}
        institutions={[]}
        isLoading={false}
        {...noopActions}
      />,
    );

    expect(html).toContain("Start planning");
    expect(html).toContain("One click");
    expect(html).not.toContain("Budget Name");
  });

  it("renders expected monthly stat cards, income sources, and the expense sheet", () => {
    const html = renderToStaticMarkup(
      <BudgetPlanView
        accounts={[]}
        activeBudget={activeBudget}
        currency="USD"
        expenseCategories={[{ id: "category_1", name: "Housing" }]}
        institutions={[]}
        isLoading={false}
        {...noopActions}
      />,
    );

    expect(html).toContain("Expected monthly income");
    expect(html).toContain("Expected monthly expenses");
    expect(html).toContain("Expected remaining");
    expect(html).toContain("Surplus");
    expect(html).toContain("$8,500.00");
    expect(html).toContain("$6,100.00");
    expect(html).toContain("Income sources");
    expect(html).toContain("Expected expenses");
    expect(html).toContain("Salary");
    expect(html).toContain("Rent");
    expect(html).toContain("Expected monthly spend by account");
  });
});
