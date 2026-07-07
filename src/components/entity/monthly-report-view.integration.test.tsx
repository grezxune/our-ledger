import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MonthlyReportView } from "@/components/entity/monthly-report-view";
import { FIXTURE_ACCOUNTS, FIXTURE_SNAPSHOT } from "@/components/entity/monthly-snapshot-fixture";

const noopActions = {
  addUnplannedIncomeSourceAction: async () => {},
  removeUnplannedIncomeSourceAction: async () => {},
  addOneOffExpenseEntryAction: async () => {},
  removeOneOffExpenseEntryAction: async () => {},
  upsertMonthlyAccountBalanceAction: async () => {},
  removeMonthlyAccountBalanceAction: async () => {},
  upsertCreditCardReconciliationAction: async () => {},
  removeCreditCardReconciliationAction: async () => {},
};

describe("monthly report view", () => {
  it("renders month navigation, actual stat cards with variance chips, and variance bars", () => {
    const html = renderToStaticMarkup(
      <MonthlyReportView
        accounts={FIXTURE_ACCOUNTS}
        currency="USD"
        entityId="entity_1"
        hasActiveBudget
        isLoading={false}
        month="2026-03"
        setSnapshotMonthAction={() => {}}
        snapshot={FIXTURE_SNAPSHOT}
        {...noopActions}
      />,
    );

    expect(html).toContain("Monthly report");
    expect(html).toContain("March 2026");
    expect(html).toContain("Go to previous month");
    expect(html).toContain("Today");
    expect(html).toContain("Actual income");
    expect(html).toContain("Actual spending");
    expect(html).toContain("Actual remaining");
    expect(html).toContain("+$400.00 vs plan");
    expect(html).toContain("+$200.00 vs plan");
    expect(html).toContain("Plan vs actual");
    expect(html).toContain("Income");
    expect(html).toContain("Spending");
    expect(html).toContain("Remaining");
    expect(html).toContain("Record actuals");
  });

  it("routes users without an active budget to the plan page", () => {
    const html = renderToStaticMarkup(
      <MonthlyReportView
        accounts={[]}
        currency="USD"
        entityId="entity_1"
        hasActiveBudget={false}
        isLoading={false}
        month="2026-03"
        setSnapshotMonthAction={() => {}}
        snapshot={undefined}
        {...noopActions}
      />,
    );

    expect(html).toContain("Plan before you report");
    expect(html).toContain("Start planning");
    expect(html).toContain("/entity/entity_1/budget");
  });
});
