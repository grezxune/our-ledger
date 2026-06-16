export type SpendStatus = "over" | "watch" | "under" | "unplanned";

export interface StatementLineItem {
  category: string;
  direction: "debit" | "credit";
  amountCents: number;
  merchant?: string;
  description: string;
}

export interface PlannedCategory {
  category: string;
  plannedMonthlyCents: number;
}

export interface CategoryInsight {
  category: string;
  actualCents: number;
  plannedCents: number;
  varianceCents: number;
  /** Ratio of actual to planned (0 when no plan exists). */
  ratio: number;
  status: SpendStatus;
}

export interface MerchantTotal {
  merchant: string;
  amountCents: number;
  count: number;
}

export interface StatementInsights {
  totalSpendCents: number;
  totalIncomeCents: number;
  totalPlannedCents: number;
  categories: CategoryInsight[];
  overspentCategories: CategoryInsight[];
  topMerchants: MerchantTotal[];
}

function classify(actualCents: number, plannedCents: number): { ratio: number; status: SpendStatus } {
  if (plannedCents <= 0) {
    return { ratio: 0, status: "unplanned" };
  }
  const ratio = actualCents / plannedCents;
  if (ratio > 1) return { ratio, status: "over" };
  if (ratio >= 0.9) return { ratio, status: "watch" };
  return { ratio, status: "under" };
}

/**
 * Aggregates classified statement line items into category spend, compares against the
 * planned monthly budget, and surfaces overspending and top merchants.
 */
export function buildStatementInsights(
  lineItems: StatementLineItem[],
  plannedByCategory: PlannedCategory[],
): StatementInsights {
  const plannedMap = new Map<string, number>();
  for (const planned of plannedByCategory) {
    plannedMap.set(planned.category.toLowerCase(), planned.plannedMonthlyCents);
  }

  const actualByCategory = new Map<string, number>();
  const merchantMap = new Map<string, MerchantTotal>();
  let totalSpendCents = 0;
  let totalIncomeCents = 0;

  for (const item of lineItems) {
    if (item.direction === "credit") {
      totalIncomeCents += item.amountCents;
      continue;
    }
    totalSpendCents += item.amountCents;
    const categoryKey = item.category.trim() || "Uncategorized";
    actualByCategory.set(categoryKey, (actualByCategory.get(categoryKey) || 0) + item.amountCents);

    const merchantKey = (item.merchant || item.description).trim() || "Unknown";
    const existing = merchantMap.get(merchantKey);
    if (existing) {
      existing.amountCents += item.amountCents;
      existing.count += 1;
    } else {
      merchantMap.set(merchantKey, { merchant: merchantKey, amountCents: item.amountCents, count: 1 });
    }
  }

  // Include planned categories that had no spend so the meeting view shows full coverage.
  for (const planned of plannedByCategory) {
    if (!actualByCategory.has(planned.category)) {
      actualByCategory.set(planned.category, actualByCategory.get(planned.category) || 0);
    }
  }

  const categories: CategoryInsight[] = [...actualByCategory.entries()]
    .map(([category, actualCents]) => {
      const plannedCents = plannedMap.get(category.toLowerCase()) || 0;
      const { ratio, status } = classify(actualCents, plannedCents);
      return {
        category,
        actualCents,
        plannedCents,
        varianceCents: actualCents - plannedCents,
        ratio,
        status,
      };
    })
    .sort((left, right) => right.actualCents - left.actualCents);

  const totalPlannedCents = plannedByCategory.reduce((sum, item) => sum + item.plannedMonthlyCents, 0);
  const overspentCategories = categories
    .filter((item) => item.status === "over")
    .sort((left, right) => right.varianceCents - left.varianceCents);
  const topMerchants = [...merchantMap.values()]
    .sort((left, right) => right.amountCents - left.amountCents)
    .slice(0, 5);

  return {
    totalSpendCents,
    totalIncomeCents,
    totalPlannedCents,
    categories,
    overspentCategories,
    topMerchants,
  };
}
