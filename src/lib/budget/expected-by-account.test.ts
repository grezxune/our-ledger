import { describe, expect, it } from "bun:test";
import { groupExpectedExpenseByAccount } from "@/lib/budget/expected-by-account";

const checking = { id: "acc_1", name: "Checking", purpose: "expense_funding" as const };
const card = { id: "acc_2", name: "Card", purpose: "credit_card" as const };

describe("groupExpectedExpenseByAccount", () => {
  it("sums monthly-normalized expected expense per account", () => {
    const result = groupExpectedExpenseByAccount([
      { amountCents: 50000, cadence: "monthly", paidFromAccount: checking },
      { amountCents: 12000, cadence: "yearly", paidFromAccount: checking },
      { amountCents: 10000, cadence: "monthly", paidFromAccount: card },
    ]);
    const checkingTotal = result.find((item) => item.accountId === "acc_1");
    expect(checkingTotal?.monthlyCents).toBe(51000);
    expect(checkingTotal?.itemCount).toBe(2);
  });

  it("buckets expenses with no paid-from account as unassigned and sorts descending", () => {
    const result = groupExpectedExpenseByAccount([
      { amountCents: 1000, cadence: "monthly" },
      { amountCents: 90000, cadence: "monthly", paidFromAccount: checking },
    ]);
    expect(result[0].accountId).toBe("acc_1");
    expect(result[1].accountId).toBeNull();
    expect(result[1].accountName).toBe("Unassigned");
  });
});
