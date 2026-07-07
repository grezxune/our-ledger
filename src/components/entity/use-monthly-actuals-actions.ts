"use client";

import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { BudgetWorkspace } from "@/components/entity/use-budget-workspace";
import { parseCurrencyInput } from "@/lib/currency-input";
import { ADD_ACCOUNT_OPTION } from "@/lib/domain/expense-form";

/**
 * Monthly report actions for recording actuals: unplanned income, one-off
 * expenses, account balances, and credit-card reconciliations.
 */
export function useMonthlyActualsActions(workspace: BudgetWorkspace) {
  const { activeBudget, requireUserId, showToast, snapshotMonth } = workspace;

  const addUnplannedIncomeSource = useMutation(api.budgets.mutations.addUnplannedIncomeSource);
  const removeUnplannedIncomeSource = useMutation(api.budgets.mutations.removeUnplannedIncomeSource);
  const addOneOffExpenseEntry = useMutation(api.budgets.mutations.addOneOffExpenseEntry);
  const removeOneOffExpenseEntry = useMutation(api.budgets.mutations.removeOneOffExpenseEntry);
  const upsertMonthlyAccountBalance = useMutation(api.budgets.mutations.upsertMonthlyAccountBalance);
  const removeMonthlyAccountBalance = useMutation(api.budgets.mutations.removeMonthlyAccountBalance);
  const upsertCreditCardReconciliation = useMutation(api.budgets.mutations.upsertCreditCardReconciliation);
  const removeCreditCardReconciliation = useMutation(api.budgets.mutations.removeCreditCardReconciliation);

  const requireBudgetId = useCallback(() => {
    if (!activeBudget) throw new Error("Budget not found.");
    return activeBudget.id as Id<"entityBudgets">;
  }, [activeBudget]);

  const readMonthAndAccount = useCallback((formData: FormData) => {
    const month = String(formData.get("month") || snapshotMonth).trim();
    const accountId = String(formData.get("accountId") || "").trim();
    if (!accountId || accountId === ADD_ACCOUNT_OPTION) throw new Error("Please choose an account.");
    return { month, accountId: accountId as Id<"entityAccounts"> };
  }, [snapshotMonth]);

  const addUnplannedIncomeSourceAction = useCallback(async (formData: FormData) => {
    const { month, accountId } = readMonthAndAccount(formData);
    const amount = parseCurrencyInput(formData.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Income amount must be greater than zero.");
    await addUnplannedIncomeSource({
      userId: requireUserId(),
      budgetId: requireBudgetId(),
      input: {
        month,
        accountId,
        name: String(formData.get("name") || "Unplanned Income").trim(),
        amountCents: Math.round(amount * 100),
        notes: String(formData.get("notes") || "").trim() || undefined,
      },
    });
    showToast("unplanned-income-added");
  }, [addUnplannedIncomeSource, readMonthAndAccount, requireBudgetId, requireUserId, showToast]);

  const removeUnplannedIncomeSourceAction = useCallback(async (unplannedIncomeSourceId: string) => {
    await removeUnplannedIncomeSource({
      userId: requireUserId(),
      unplannedIncomeSourceId: unplannedIncomeSourceId as Id<"budgetUnplannedIncomeSources">,
    });
    showToast("unplanned-income-removed");
  }, [removeUnplannedIncomeSource, requireUserId, showToast]);

  const addOneOffExpenseEntryAction = useCallback(async (formData: FormData) => {
    const { month, accountId } = readMonthAndAccount(formData);
    const amount = parseCurrencyInput(formData.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Expense amount must be greater than zero.");
    await addOneOffExpenseEntry({
      userId: requireUserId(),
      budgetId: requireBudgetId(),
      input: {
        month,
        accountId,
        name: String(formData.get("name") || "One-Off Expense").trim(),
        amountCents: Math.round(amount * 100),
        notes: String(formData.get("notes") || "").trim() || undefined,
      },
    });
    showToast("one-off-expense-added");
  }, [addOneOffExpenseEntry, readMonthAndAccount, requireBudgetId, requireUserId, showToast]);

  const removeOneOffExpenseEntryAction = useCallback(async (oneOffExpenseEntryId: string) => {
    await removeOneOffExpenseEntry({
      userId: requireUserId(),
      oneOffExpenseEntryId: oneOffExpenseEntryId as Id<"budgetOneOffExpenseEntries">,
    });
    showToast("one-off-expense-removed");
  }, [removeOneOffExpenseEntry, requireUserId, showToast]);

  const upsertMonthlyAccountBalanceAction = useCallback(async (formData: FormData) => {
    const { month, accountId } = readMonthAndAccount(formData);
    const balance = parseCurrencyInput(formData.get("balance"));
    if (!Number.isFinite(balance)) throw new Error("Balance must be a valid number.");
    await upsertMonthlyAccountBalance({
      userId: requireUserId(),
      budgetId: requireBudgetId(),
      input: {
        month,
        accountId,
        balanceCents: Math.round(balance * 100),
        notes: String(formData.get("notes") || "").trim() || undefined,
      },
    });
    showToast("account-balance-saved");
  }, [readMonthAndAccount, requireBudgetId, requireUserId, showToast, upsertMonthlyAccountBalance]);

  const removeMonthlyAccountBalanceAction = useCallback(async (accountBalanceId: string) => {
    await removeMonthlyAccountBalance({
      userId: requireUserId(),
      accountBalanceId: accountBalanceId as Id<"budgetMonthlyAccountBalances">,
    });
    showToast("account-balance-removed");
  }, [removeMonthlyAccountBalance, requireUserId, showToast]);

  const upsertCreditCardReconciliationAction = useCallback(async (formData: FormData) => {
    const { month, accountId } = readMonthAndAccount(formData);
    const statementBalance = parseCurrencyInput(formData.get("statementBalance"));
    const ledgerBalance = parseCurrencyInput(formData.get("ledgerBalance"));
    if (!Number.isFinite(statementBalance)) throw new Error("Statement balance must be a valid number.");
    if (!Number.isFinite(ledgerBalance)) throw new Error("Ledger balance must be a valid number.");
    await upsertCreditCardReconciliation({
      userId: requireUserId(),
      budgetId: requireBudgetId(),
      input: {
        month,
        accountId,
        statementBalanceCents: Math.round(statementBalance * 100),
        ledgerBalanceCents: Math.round(ledgerBalance * 100),
        notes: String(formData.get("notes") || "").trim() || undefined,
      },
    });
    showToast("credit-reconciliation-saved");
  }, [readMonthAndAccount, requireBudgetId, requireUserId, showToast, upsertCreditCardReconciliation]);

  const removeCreditCardReconciliationAction = useCallback(async (creditCardReconciliationId: string) => {
    await removeCreditCardReconciliation({
      userId: requireUserId(),
      creditCardReconciliationId: creditCardReconciliationId as Id<"budgetCreditCardReconciliations">,
    });
    showToast("credit-reconciliation-removed");
  }, [removeCreditCardReconciliation, requireUserId, showToast]);

  return {
    addUnplannedIncomeSourceAction,
    removeUnplannedIncomeSourceAction,
    addOneOffExpenseEntryAction,
    removeOneOffExpenseEntryAction,
    upsertMonthlyAccountBalanceAction,
    removeMonthlyAccountBalanceAction,
    upsertCreditCardReconciliationAction,
    removeCreditCardReconciliationAction,
  };
}
