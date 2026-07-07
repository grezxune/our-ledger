import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PlannedIncomeSources } from "@/components/entity/planned-income-sources";

describe("planned income sources integration", () => {
  it("renders compact table with monthly column, total row, and inline add row", () => {
    const html = renderToStaticMarkup(
      <PlannedIncomeSources
        addIncomeSourceAction={async () => {}}
        currency="USD"
        incomeSources={[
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
          {
            id: "income_2",
            budgetId: "budget_1",
            entityId: "entity_1",
            name: "Annual bonus",
            amountCents: 1200000,
            cadence: "yearly",
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
        ]}
        removeIncomeSourceAction={async () => {}}
        updateIncomeSourceAction={async () => {}}
      />,
    );

    expect(html).toContain("Income sources");
    expect(html).toContain("Source");
    expect(html).toContain("Monthly");
    expect(html).toContain("Open actions for Salary");
    expect(html).toContain("Source name");
    expect(html).toContain("Notes (optional)");
    expect(html).toContain("Salary");
    expect(html).toContain("Primary paycheck");
    // Yearly bonus of $12,000 normalizes to $1,000 monthly.
    expect(html).toContain("$1,000.00");
    expect(html).toContain("Expected monthly income");
    // Total row: $8,500 + $1,000 monthly-normalized.
    expect(html).toContain("$9,500.00");
  });

  it("renders an empty state with CTA when there are no income sources", () => {
    const html = renderToStaticMarkup(
      <PlannedIncomeSources
        addIncomeSourceAction={async () => {}}
        currency="USD"
        incomeSources={[]}
        removeIncomeSourceAction={async () => {}}
        updateIncomeSourceAction={async () => {}}
      />,
    );

    expect(html).toContain("No income sources yet");
    expect(html).toContain("Add your first income source");
    expect(html).not.toContain("Expected monthly income");
  });
});
