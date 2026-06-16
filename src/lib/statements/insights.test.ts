import { describe, expect, it } from "bun:test";
import { buildStatementInsights, type StatementLineItem } from "@/lib/statements/insights";

const lineItems: StatementLineItem[] = [
  { category: "Groceries", direction: "debit", amountCents: 60000, merchant: "Market", description: "Market" },
  { category: "Groceries", direction: "debit", amountCents: 20000, merchant: "Co-op", description: "Co-op" },
  { category: "Dining", direction: "debit", amountCents: 15000, merchant: "Cafe", description: "Cafe" },
  { category: "Subscriptions", direction: "debit", amountCents: 5000, merchant: "Stream", description: "Stream" },
  { category: "Payment", direction: "credit", amountCents: 30000, merchant: "ACH", description: "Payment" },
];

const planned = [
  { category: "Groceries", plannedMonthlyCents: 50000 },
  { category: "Dining", plannedMonthlyCents: 20000 },
];

describe("buildStatementInsights", () => {
  it("aggregates debit spend per category and excludes credits from spend", () => {
    const insights = buildStatementInsights(lineItems, planned);
    expect(insights.totalSpendCents).toBe(100000);
    expect(insights.totalIncomeCents).toBe(30000);
    const groceries = insights.categories.find((c) => c.category === "Groceries");
    expect(groceries?.actualCents).toBe(80000);
  });

  it("flags categories that exceed their planned monthly amount", () => {
    const insights = buildStatementInsights(lineItems, planned);
    const overspent = insights.overspentCategories.map((c) => c.category);
    expect(overspent).toContain("Groceries");
    expect(overspent).not.toContain("Dining");
    const groceries = insights.overspentCategories.find((c) => c.category === "Groceries");
    expect(groceries?.varianceCents).toBe(30000);
  });

  it("marks categories with no plan as unplanned", () => {
    const insights = buildStatementInsights(lineItems, planned);
    const subscriptions = insights.categories.find((c) => c.category === "Subscriptions");
    expect(subscriptions?.status).toBe("unplanned");
    expect(subscriptions?.plannedCents).toBe(0);
  });

  it("includes planned categories with no spend so the meeting view is complete", () => {
    const insights = buildStatementInsights(
      [{ category: "Dining", direction: "debit", amountCents: 1000, description: "Cafe" }],
      [{ category: "Utilities", plannedMonthlyCents: 12000 }],
    );
    const utilities = insights.categories.find((c) => c.category === "Utilities");
    expect(utilities?.actualCents).toBe(0);
    expect(utilities?.status).toBe("under");
  });

  it("matches planned categories case-insensitively and ranks top merchants", () => {
    const insights = buildStatementInsights(
      [
        { category: "groceries", direction: "debit", amountCents: 70000, merchant: "Market", description: "Market" },
      ],
      [{ category: "Groceries", plannedMonthlyCents: 50000 }],
    );
    expect(insights.categories[0].status).toBe("over");
    expect(insights.topMerchants[0].merchant).toBe("Market");
    expect(insights.topMerchants[0].amountCents).toBe(70000);
  });
});
