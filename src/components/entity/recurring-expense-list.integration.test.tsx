import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RecurringExpenseList } from "@/components/entity/recurring-expense-list";

const accounts = [
  {
    id: "account_1",
    entityId: "entity_1",
    name: "Main Checking",
    currency: "USD",
    purpose: "expense_funding" as const,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

describe("recurring expense list", () => {
  it("renders dense rows with monthly normalization, auto-pay indicator, and total row", () => {
    const html = renderToStaticMarkup(
      <RecurringExpenseList
        accounts={accounts}
        currency="USD"
        expenseCategories={[{ id: "category_1", name: "Housing" }]}
        recurringExpenses={[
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
          {
            id: "expense_2",
            budgetId: "budget_1",
            entityId: "entity_1",
            name: "Insurance",
            accountId: "account_1",
            categoryId: "category_1",
            amountCents: 120000,
            cadence: "yearly",
            autoPay: false,
            category: "Housing",
            paidFromAccount: { id: "account_1", name: "Main Checking", purpose: "expense_funding" },
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
        ]}
        removeRecurringExpenseAction={async () => {}}
        updateRecurringExpenseAction={async () => {}}
      />,
    );

    expect(html).toContain("Rent");
    expect(html).toContain("Housing");
    expect(html).toContain("Main Checking");
    expect(html).toContain("Auto-pay");
    expect(html).toContain("Manual");
    expect(html).toContain("Open actions for recurring expense Rent");
    expect(html).toContain("$2,400.00");
    // Yearly $1,200 normalizes to $100 monthly.
    expect(html).toContain("$100.00");
    expect(html).toContain("Expected monthly expenses");
    // Total row: $2,400 + $100.
    expect(html).toContain("$2,500.00");
  });

  it("renders an empty state with CTA when there are no expected expenses", () => {
    const html = renderToStaticMarkup(
      <RecurringExpenseList
        accounts={accounts}
        currency="USD"
        expenseCategories={[]}
        recurringExpenses={[]}
        removeRecurringExpenseAction={async () => {}}
        updateRecurringExpenseAction={async () => {}}
      />,
    );

    expect(html).toContain("No expected expenses yet");
    expect(html).toContain("Add your first expected expense");
    expect(html).not.toContain("Expected monthly expenses");
  });
});
