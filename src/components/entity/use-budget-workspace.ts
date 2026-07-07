"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useAuthUser } from "@/hooks/use-auth-user";
import { getCurrentMonthKey, isMonthKey } from "@/lib/budget/monthly";
import type { BudgetMonthlySnapshot, EntityAccount, EntityBudget } from "@/lib/domain/types";
import type { ToastKey } from "@/lib/navigation/toast";
import { withToast } from "@/lib/navigation/toast";

export interface NamedEntityRecord {
  id: string;
  entityId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetWorkspace {
  resolvedEntityId: Id<"entities">;
  isBudgetsLoading: boolean;
  budgets: EntityBudget[];
  activeBudget: EntityBudget | null;
  accounts: EntityAccount[];
  institutions: NamedEntityRecord[];
  expenseCategories: NamedEntityRecord[];
  snapshotMonth: string;
  setSnapshotMonthAction: (month: string) => void;
  monthlySnapshot: BudgetMonthlySnapshot | undefined;
  showToast: (toast: ToastKey) => void;
  requireUserId: () => Id<"users">;
}

/**
 * Shared reactive data layer for the budget plan and monthly report screens:
 * Convex queries, active-budget resolution, snapshot month state, and toasts.
 */
export function useBudgetWorkspace(entityId: string): BudgetWorkspace {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { authArgs, userId } = useAuthUser();
  const resolvedEntityId = entityId as Id<"entities">;
  const queryArgs = useMemo(() => authArgs({ entityId: resolvedEntityId }), [authArgs, resolvedEntityId]);

  const budgetsQuery = useQuery(api.budgets.queries.listByEntity, queryArgs);
  const accountsQuery = useQuery(api.accounts.queries.listByEntity, queryArgs);
  const institutionsQuery = useQuery(api.institutions.queries.listByEntity, queryArgs);
  const expenseCategoriesQuery = useQuery(api.expenseCategories.queries.listByEntity, queryArgs);
  const budgets = useMemo(() => ((budgetsQuery as EntityBudget[] | undefined) ?? []), [budgetsQuery]);
  const accounts = useMemo(() => (accountsQuery || []) as EntityAccount[], [accountsQuery]);
  const institutions = useMemo(() => (institutionsQuery || []) as NamedEntityRecord[], [institutionsQuery]);
  const expenseCategories = useMemo(
    () => (expenseCategoriesQuery || []) as NamedEntityRecord[],
    [expenseCategoriesQuery],
  );
  const activeBudget = budgets.find((budget) => budget.status === "active") || budgets[0] || null;

  const [snapshotMonth, setSnapshotMonth] = useState(() => getCurrentMonthKey());
  const monthlySnapshotQueryArgs = useMemo(() => {
    if (!activeBudget) {
      return "skip";
    }
    return authArgs({ budgetId: activeBudget.id as Id<"entityBudgets">, month: snapshotMonth });
  }, [activeBudget, authArgs, snapshotMonth]);
  const monthlySnapshotQuery = useQuery(api.budgets.queries.getMonthlySnapshot, monthlySnapshotQueryArgs);
  const monthlySnapshot = monthlySnapshotQuery as BudgetMonthlySnapshot | undefined;

  const showToast = useCallback(
    (toast: ToastKey) => {
      const search = searchParams.toString();
      const currentPath = search ? `${pathname}?${search}` : pathname;
      router.replace(withToast(currentPath, toast), { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const requireUserId = useCallback(() => {
    if (!userId) throw new Error("Authentication required.");
    return userId;
  }, [userId]);

  const setSnapshotMonthAction = useCallback((month: string) => {
    if (!isMonthKey(month)) {
      return;
    }
    setSnapshotMonth(month);
  }, []);

  return {
    resolvedEntityId,
    isBudgetsLoading: budgetsQuery === undefined,
    budgets,
    activeBudget,
    accounts,
    institutions,
    expenseCategories,
    snapshotMonth,
    setSnapshotMonthAction,
    monthlySnapshot,
    showToast,
    requireUserId,
  };
}
