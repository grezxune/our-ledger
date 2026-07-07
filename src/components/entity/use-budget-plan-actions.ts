"use client";

import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  applyAddIncomeSourceOptimistic,
  applyAddRecurringExpenseOptimistic,
  applyCreateBudgetOptimistic,
  applyRemoveIncomeSourceOptimistic,
  applyRemoveRecurringExpenseOptimistic,
  isMissingConvexFunctionError,
  type AddIncomeSourceArgs,
  type AddRecurringExpenseArgs,
  type CreateBudgetArgs,
  type RemoveIncomeSourceArgs,
  type RemoveRecurringExpenseArgs,
} from "@/components/entity/budget-optimistic";
import type { BudgetWorkspace } from "@/components/entity/use-budget-workspace";
import { parseCurrencyInput } from "@/lib/currency-input";
import { ADD_ACCOUNT_OPTION, ADD_EXPENSE_CATEGORY_OPTION, parseCheckboxValue } from "@/lib/domain/expense-form";
import type { BudgetPeriod } from "@/lib/domain/types";

interface UseBudgetPlanActionsInput {
  workspace: BudgetWorkspace;
  entityName: string;
}

function readCadence(formData: FormData): BudgetPeriod {
  return (formData.get("cadence") as BudgetPeriod) || "monthly";
}

function readAmountCents(formData: FormData, key: string, message: string): number {
  const amount = parseCurrencyInput(formData.get(key));
  if (!Number.isFinite(amount) || amount <= 0) throw new Error(message);
  return Math.round(amount * 100);
}

/**
 * Plan-screen actions: one-click budget provisioning plus income-source and
 * recurring-expense CRUD with optimistic Convex cache updates.
 */
export function useBudgetPlanActions({ workspace, entityName }: UseBudgetPlanActionsInput) {
  const { budgets, activeBudget, resolvedEntityId, requireUserId, showToast } = workspace;

  const createBudget = useMutation(api.budgets.mutations.createBudget).withOptimisticUpdate((localStore, args) =>
    applyCreateBudgetOptimistic(localStore, args as unknown as CreateBudgetArgs),
  );
  const addIncomeSource = useMutation(api.budgets.mutations.addIncomeSource).withOptimisticUpdate((localStore, args) =>
    applyAddIncomeSourceOptimistic(localStore, args as unknown as AddIncomeSourceArgs),
  );
  const removeIncomeSource = useMutation(api.budgets.mutations.removeIncomeSource).withOptimisticUpdate(
    (localStore, args) => applyRemoveIncomeSourceOptimistic(localStore, args as unknown as RemoveIncomeSourceArgs),
  );
  const addRecurringExpense = useMutation(api.budgets.mutations.addRecurringExpense).withOptimisticUpdate(
    (localStore, args) => applyAddRecurringExpenseOptimistic(localStore, args as unknown as AddRecurringExpenseArgs),
  );
  const removeRecurringExpense = useMutation(api.budgets.mutations.removeRecurringExpense).withOptimisticUpdate(
    (localStore, args) => applyRemoveRecurringExpenseOptimistic(localStore, args as unknown as RemoveRecurringExpenseArgs),
  );
  const updateIncomeSource = useMutation(api.budgets.incomeMutations.updateIncomeSource);
  const updateRecurringExpense = useMutation(api.budgets.incomeMutations.updateRecurringExpense);

  const startPlanningAction = useCallback(async () => {
    await createBudget({
      userId: requireUserId(),
      entityId: resolvedEntityId,
      input: {
        name: `${entityName.trim() || "Entity"} budget`,
        period: "monthly",
        effectiveDate: new Date().toISOString().slice(0, 10),
      },
    });
    showToast("budget-created");
  }, [createBudget, entityName, requireUserId, resolvedEntityId, showToast]);

  const addIncomeSourceAction = useCallback(async (formData: FormData) => {
    if (!activeBudget) throw new Error("Budget not found.");
    await addIncomeSource({
      userId: requireUserId(),
      budgetId: activeBudget.id as Id<"entityBudgets">,
      input: {
        name: String(formData.get("name") || "Income Source").trim(),
        amountCents: readAmountCents(formData, "amount", "Income amount must be greater than zero."),
        cadence: readCadence(formData),
        notes: String(formData.get("notes") || "").trim() || undefined,
      },
    });
    showToast("income-source-added");
  }, [activeBudget, addIncomeSource, requireUserId, showToast]);

  const updateIncomeSourceAction = useCallback(async (incomeSourceId: string, formData: FormData) => {
    const payload = {
      name: String(formData.get("name") || "Income Source").trim(),
      amountCents: readAmountCents(formData, "amount", "Income amount must be greater than zero."),
      cadence: readCadence(formData),
      notes: String(formData.get("notes") || "").trim() || undefined,
    };
    try {
      await updateIncomeSource({ userId: requireUserId(), incomeSourceId: incomeSourceId as Id<"budgetIncomeSources">, input: payload });
    } catch (error) {
      if (!isMissingConvexFunctionError(error, "budgets/incomeMutations:updateIncomeSource")) throw error;
      const budget = budgets.find((item) => item.incomeSources.some((line) => line.id === incomeSourceId));
      if (!budget) throw new Error("Income source not found.");
      const replacementId = await addIncomeSource({ userId: requireUserId(), budgetId: budget.id as Id<"entityBudgets">, input: payload });
      await removeIncomeSource({ userId: requireUserId(), incomeSourceId: incomeSourceId as Id<"budgetIncomeSources"> }).catch(async (removeError) => {
        await removeIncomeSource({ userId: requireUserId(), incomeSourceId: replacementId });
        throw removeError;
      });
    }
    showToast("income-source-updated");
  }, [addIncomeSource, budgets, removeIncomeSource, requireUserId, showToast, updateIncomeSource]);

  const removeIncomeSourceAction = useCallback(async (incomeSourceId: string) => {
    await removeIncomeSource({ userId: requireUserId(), incomeSourceId: incomeSourceId as Id<"budgetIncomeSources"> });
    showToast("income-source-removed");
  }, [removeIncomeSource, requireUserId, showToast]);

  const readRecurringExpensePayload = useCallback((formData: FormData) => {
    const accountId = String(formData.get("accountId") || "").trim();
    const categoryId = String(formData.get("categoryId") || "").trim();
    if (!accountId || accountId === ADD_ACCOUNT_OPTION) throw new Error("Please select a valid paid-from account.");
    if (!categoryId || categoryId === ADD_EXPENSE_CATEGORY_OPTION) throw new Error("Please select a valid expense category.");
    return {
      name: String(formData.get("name") || "Recurring Expense").trim(),
      amountCents: readAmountCents(formData, "amount", "Recurring expense amount must be greater than zero."),
      cadence: readCadence(formData),
      autoPay: parseCheckboxValue(formData, "autoPay"),
      accountId: accountId as Id<"entityAccounts">,
      categoryId: categoryId as Id<"entityExpenseCategories">,
      notes: String(formData.get("notes") || "").trim() || undefined,
    };
  }, []);

  const addRecurringExpenseAction = useCallback(async (formData: FormData) => {
    if (!activeBudget) throw new Error("Budget not found.");
    await addRecurringExpense({
      userId: requireUserId(),
      budgetId: activeBudget.id as Id<"entityBudgets">,
      input: readRecurringExpensePayload(formData),
    });
    showToast("recurring-expense-added");
  }, [activeBudget, addRecurringExpense, readRecurringExpensePayload, requireUserId, showToast]);

  const updateRecurringExpenseAction = useCallback(async (recurringExpenseId: string, formData: FormData) => {
    const payload = readRecurringExpensePayload(formData);
    try {
      await updateRecurringExpense({ userId: requireUserId(), recurringExpenseId: recurringExpenseId as Id<"budgetRecurringExpenses">, input: payload });
    } catch (error) {
      if (!isMissingConvexFunctionError(error, "budgets/incomeMutations:updateRecurringExpense")) throw error;
      const budget = budgets.find((item) => item.recurringExpenses.some((line) => line.id === recurringExpenseId));
      if (!budget) throw new Error("Recurring expense not found.");
      const replacementId = await addRecurringExpense({ userId: requireUserId(), budgetId: budget.id as Id<"entityBudgets">, input: payload });
      await removeRecurringExpense({ userId: requireUserId(), recurringExpenseId: recurringExpenseId as Id<"budgetRecurringExpenses"> }).catch(async (removeError) => {
        await removeRecurringExpense({ userId: requireUserId(), recurringExpenseId: replacementId });
        throw removeError;
      });
    }
    showToast("recurring-expense-updated");
  }, [addRecurringExpense, budgets, readRecurringExpensePayload, removeRecurringExpense, requireUserId, showToast, updateRecurringExpense]);

  const removeRecurringExpenseAction = useCallback(async (recurringExpenseId: string) => {
    await removeRecurringExpense({ userId: requireUserId(), recurringExpenseId: recurringExpenseId as Id<"budgetRecurringExpenses"> });
    showToast("recurring-expense-removed");
  }, [removeRecurringExpense, requireUserId, showToast]);

  return {
    startPlanningAction,
    addIncomeSourceAction,
    updateIncomeSourceAction,
    removeIncomeSourceAction,
    addRecurringExpenseAction,
    updateRecurringExpenseAction,
    removeRecurringExpenseAction,
  };
}
