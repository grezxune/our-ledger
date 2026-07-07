import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MonthlyBudgetSnapshot } from "@/components/entity/monthly-budget-snapshot";
import { FIXTURE_ACCOUNTS, FIXTURE_SNAPSHOT } from "@/components/entity/monthly-snapshot-fixture";

describe("monthly budget snapshot", () => {
  it("renders recommended movement and all actuals capture sections", () => {
    const html = renderToStaticMarkup(
      <MonthlyBudgetSnapshot
        accounts={FIXTURE_ACCOUNTS}
        addOneOffExpenseEntryAction={async () => {}}
        addUnplannedIncomeSourceAction={async () => {}}
        currency="USD"
        month="2026-03"
        removeCreditCardReconciliationAction={async () => {}}
        removeMonthlyAccountBalanceAction={async () => {}}
        removeOneOffExpenseEntryAction={async () => {}}
        removeUnplannedIncomeSourceAction={async () => {}}
        snapshot={FIXTURE_SNAPSHOT}
        upsertCreditCardReconciliationAction={async () => {}}
        upsertMonthlyAccountBalanceAction={async () => {}}
      />,
    );

    expect(html).toContain("Recommended movement");
    expect(html).toContain("Expense funding accounts");
    expect(html).toContain("Payoff reserve accounts");
    expect(html).toContain("Record actuals");
    expect(html).toContain("Account balances");
    expect(html).toContain("Unplanned income");
    expect(html).toContain("One-off expenses");
    expect(html).toContain("Credit card reconciliation");
    expect(html).toContain("Tax refund");
    expect(html).toContain("Car repair");
    expect(html).toContain("$3,100.00");
    expect(html).toContain("Total movement needed");
  });

  it("uses semantic payoff messaging for reconciliation gaps", () => {
    const html = renderToStaticMarkup(
      <MonthlyBudgetSnapshot
        accounts={FIXTURE_ACCOUNTS}
        addOneOffExpenseEntryAction={async () => {}}
        addUnplannedIncomeSourceAction={async () => {}}
        currency="USD"
        month="2026-03"
        removeCreditCardReconciliationAction={async () => {}}
        removeMonthlyAccountBalanceAction={async () => {}}
        removeOneOffExpenseEntryAction={async () => {}}
        removeUnplannedIncomeSourceAction={async () => {}}
        snapshot={FIXTURE_SNAPSHOT}
        upsertCreditCardReconciliationAction={async () => {}}
        upsertMonthlyAccountBalanceAction={async () => {}}
      />,
    );

    expect(html).toContain("Move $100.00");
    expect(html).not.toContain("alert(");
  });
});
