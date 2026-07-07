import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { OptimisticLocalStore } from "convex/browser";
import { calculateBudgetSummary } from "@/lib/budget/math";
import type { BudgetPeriod, EntityBudget } from "@/lib/domain/types";

export interface CreateBudgetArgs {
  userId: Id<"users">;
  entityId: Id<"entities">;
  input: { name: string; period: BudgetPeriod; effectiveDate: string };
}

export interface AddIncomeSourceArgs {
  userId: Id<"users">;
  budgetId: Id<"entityBudgets">;
  input: { name: string; amountCents: number; cadence: BudgetPeriod; notes?: string };
}

export interface RemoveIncomeSourceArgs {
  userId: Id<"users">;
  incomeSourceId: Id<"budgetIncomeSources">;
}

export interface AddRecurringExpenseArgs {
  userId: Id<"users">;
  budgetId: Id<"entityBudgets">;
  input: {
    name: string;
    amountCents: number;
    cadence: BudgetPeriod;
    autoPay?: boolean;
    accountId?: Id<"entityAccounts">;
    categoryId: Id<"entityExpenseCategories">;
    notes?: string;
  };
}

export interface RemoveRecurringExpenseArgs {
  userId: Id<"users">;
  recurringExpenseId: Id<"budgetRecurringExpenses">;
}

/** Normalizes a user-entered name for stable optimistic ids and lookups. */
export function normalizeInlineName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Detects deployments that predate a given public Convex function. */
export function isMissingConvexFunctionError(error: unknown, functionPath: string): boolean {
  return error instanceof Error && error.message.includes(`Could not find public function for '${functionPath}'`);
}

function withSummary(budget: EntityBudget): EntityBudget {
  return {
    ...budget,
    summary: calculateBudgetSummary({
      period: budget.period,
      incomes: budget.incomeSources.map((item) => ({ amountCents: item.amountCents, cadence: item.cadence })),
      expenses: budget.recurringExpenses.map((item) => ({ amountCents: item.amountCents, cadence: item.cadence })),
    }),
  };
}

function sortBudgets(budgets: EntityBudget[]): EntityBudget[] {
  return [...budgets].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

function updateBudgetListQueries(
  localStore: OptimisticLocalStore,
  updater: (budgets: EntityBudget[]) => EntityBudget[] | null,
) {
  const entries = localStore.getAllQueries(api.budgets.queries.listByEntity);
  for (const entry of entries) {
    if (!entry.value) continue;
    const updated = updater(entry.value as EntityBudget[]);
    if (!updated) continue;
    localStore.setQuery(api.budgets.queries.listByEntity, entry.args, updated);
  }
}

/** Optimistically inserts a freshly created active budget into list queries. */
export function applyCreateBudgetOptimistic(localStore: OptimisticLocalStore, args: CreateBudgetArgs) {
  const now = new Date().toISOString();
  updateBudgetListQueries(localStore, (currentBudgets) =>
    sortBudgets([
      ...currentBudgets,
      {
        id: `optimistic-budget-${args.input.period}-${args.input.effectiveDate}-${normalizeInlineName(args.input.name)}`,
        entityId: args.entityId,
        name: args.input.name.trim(),
        period: args.input.period,
        effectiveDate: args.input.effectiveDate,
        status: "active",
        incomeSources: [],
        recurringExpenses: [],
        summary: {
          projectedIncomeCents: 0,
          projectedExpenseCents: 0,
          expectedMonthlyFundingNeedCents: 0,
          expectedRemainingCents: 0,
        },
        createdAt: now,
        updatedAt: now,
      },
    ]),
  );
}

/** Optimistically appends an income source and recomputes budget summaries. */
export function applyAddIncomeSourceOptimistic(localStore: OptimisticLocalStore, args: AddIncomeSourceArgs) {
  const now = new Date().toISOString();
  updateBudgetListQueries(localStore, (currentBudgets) => {
    let changed = false;
    const next = currentBudgets.map((budget) => {
      if (budget.id !== args.budgetId) return budget;
      changed = true;
      return withSummary({
        ...budget,
        updatedAt: now,
        incomeSources: [
          ...budget.incomeSources,
          {
            id: `optimistic-income-${budget.id}-${normalizeInlineName(args.input.name)}-${args.input.amountCents}-${args.input.cadence}`,
            budgetId: budget.id,
            entityId: budget.entityId,
            createdAt: now,
            updatedAt: now,
            ...args.input,
          },
        ],
      });
    });
    return changed ? sortBudgets(next) : null;
  });
}

/** Optimistically removes an income source and recomputes budget summaries. */
export function applyRemoveIncomeSourceOptimistic(localStore: OptimisticLocalStore, args: RemoveIncomeSourceArgs) {
  updateBudgetListQueries(localStore, (currentBudgets) => {
    let changed = false;
    const next = currentBudgets.map((budget) => {
      if (!budget.incomeSources.some((item) => item.id === args.incomeSourceId)) return budget;
      changed = true;
      return withSummary({ ...budget, incomeSources: budget.incomeSources.filter((item) => item.id !== args.incomeSourceId) });
    });
    return changed ? next : null;
  });
}

/** Optimistically appends a recurring expense and recomputes budget summaries. */
export function applyAddRecurringExpenseOptimistic(localStore: OptimisticLocalStore, args: AddRecurringExpenseArgs) {
  const now = new Date().toISOString();
  updateBudgetListQueries(localStore, (currentBudgets) => {
    let changed = false;
    const next = currentBudgets.map((budget) => {
      if (budget.id !== args.budgetId) return budget;
      changed = true;
      return withSummary({
        ...budget,
        updatedAt: now,
        recurringExpenses: [
          ...budget.recurringExpenses,
          {
            id: `optimistic-recurring-${budget.id}-${normalizeInlineName(args.input.name)}-${args.input.amountCents}-${args.input.cadence}`,
            budgetId: budget.id,
            entityId: budget.entityId,
            createdAt: now,
            updatedAt: now,
            category: budget.recurringExpenses.find((item) => item.categoryId === args.input.categoryId)?.category,
            ...args.input,
            autoPay: args.input.autoPay ?? false,
          },
        ],
      });
    });
    return changed ? sortBudgets(next) : null;
  });
}

/** Optimistically removes a recurring expense and recomputes budget summaries. */
export function applyRemoveRecurringExpenseOptimistic(localStore: OptimisticLocalStore, args: RemoveRecurringExpenseArgs) {
  updateBudgetListQueries(localStore, (currentBudgets) => {
    let changed = false;
    const next = currentBudgets.map((budget) => {
      if (!budget.recurringExpenses.some((item) => item.id === args.recurringExpenseId)) return budget;
      changed = true;
      return withSummary({
        ...budget,
        recurringExpenses: budget.recurringExpenses.filter((item) => item.id !== args.recurringExpenseId),
      });
    });
    return changed ? next : null;
  });
}
