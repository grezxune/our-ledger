import { v } from "convex/values";
import { authenticatedQuery } from "../lib/authFunctions";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { requireMembership } from "../lib/permissions";
import { normalizeBudgetAmountCents } from "../budgets/math";

function mapImport(item: Doc<"statementImports">) {
  return {
    id: item._id,
    entityId: item.entityId,
    budgetId: item.budgetId,
    month: item.month,
    fileName: item.fileName,
    source: item.source,
    status: item.status,
    model: item.model,
    accountName: item.accountName,
    summary: item.summary,
    totalSpendCents: item.totalSpendCents,
    totalIncomeCents: item.totalIncomeCents,
    transactionCount: item.transactionCount,
    ledgerImportedAt: item.ledgerImportedAt,
    createdBy: item.createdByEmail,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

/**
 * Returns the planned monthly spend per category from an entity's most recent budget.
 */
async function loadPlannedByCategory(ctx: QueryCtx, entityId: Doc<"entities">["_id"]) {
  const budgets = await ctx.db
    .query("entityBudgets")
    .withIndex("by_entityId", (q) => q.eq("entityId", entityId))
    .collect();
  if (budgets.length === 0) {
    return [];
  }
  const budget = budgets.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))[0];
  const expenses = await ctx.db
    .query("budgetRecurringExpenses")
    .withIndex("by_budgetId", (q) => q.eq("budgetId", budget._id))
    .collect();

  const totals = new Map<string, number>();
  for (const expense of expenses) {
    const key = (expense.category || "Uncategorized").trim() || "Uncategorized";
    const monthly = normalizeBudgetAmountCents(expense.amountCents, expense.cadence, "monthly");
    totals.set(key, (totals.get(key) || 0) + monthly);
  }
  return [...totals.entries()].map(([category, plannedMonthlyCents]) => ({
    category,
    plannedMonthlyCents,
  }));
}

/**
 * Lists statement imports for an authorized entity member, newest first.
 */
export const listImports = authenticatedQuery({
  args: {
    userId: v.id("users"),
    entityId: v.id("entities"),
  },
  handler: async (ctx, args) => {
    await requireMembership(ctx, args.userId, args.entityId);
    const imports = await ctx.db
      .query("statementImports")
      .withIndex("by_entityId", (q) => q.eq("entityId", args.entityId))
      .collect();
    return imports
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map(mapImport);
  },
});

/**
 * Loads one statement import with its classified line items and planned-spend context.
 */
export const getImportInsights = authenticatedQuery({
  args: {
    userId: v.id("users"),
    importId: v.id("statementImports"),
  },
  handler: async (ctx, args) => {
    const statement = await ctx.db.get(args.importId);
    if (!statement) {
      throw new Error("Statement import not found.");
    }
    await requireMembership(ctx, args.userId, statement.entityId);

    const [lineItems, plannedByCategory] = await Promise.all([
      ctx.db
        .query("statementTransactions")
        .withIndex("by_importId", (q) => q.eq("importId", args.importId))
        .collect(),
      loadPlannedByCategory(ctx, statement.entityId),
    ]);

    return {
      import: mapImport(statement),
      transactions: lineItems
        .sort((left, right) => right.date.localeCompare(left.date))
        .map((item) => ({
          id: item._id,
          date: item.date,
          description: item.description,
          merchant: item.merchant,
          category: item.category,
          direction: item.direction,
          amountCents: item.amountCents,
        })),
      plannedByCategory,
    };
  },
});
