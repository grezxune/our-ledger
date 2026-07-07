"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import {
  ADD_ACCOUNT_OPTION,
  ADD_EXPENSE_CATEGORY_OPTION,
  buildNamedEntityOptions,
  hasRealSelection,
} from "@/lib/domain/expense-form";
import type { AccountPurpose, EntityAccount } from "@/lib/domain/types";

export interface NamedOption {
  id: string;
  name: string;
}

export interface AccountOption {
  id: string;
  name: string;
  purpose: AccountPurpose;
}

interface UseExpensePlannerOptionsInput {
  accounts: EntityAccount[];
  institutions: NamedOption[];
  expenseCategories: NamedOption[];
  createExpenseCategoryAction: (formData: FormData) => Promise<NamedOption>;
}

/** Merges live server items with locally created ones, deduped by id (server wins). */
function mergeById<T extends { id: string }>(serverItems: T[], localItems: T[]): T[] {
  const serverIds = new Set(serverItems.map((item) => item.id));
  return [...serverItems, ...localItems.filter((item) => !serverIds.has(item.id))];
}

/**
 * Manages the paid-from account and expense category collections behind the
 * recurring-expense planner. Locally created options are merged with the live
 * Convex lists (no state-sync effects) so new entries are selectable instantly.
 */
export function useExpensePlannerOptions({
  accounts,
  institutions,
  expenseCategories,
  createExpenseCategoryAction,
}: UseExpensePlannerOptionsInput) {
  const [localAccounts, setLocalAccounts] = useState<AccountOption[]>([]);
  const [localInstitutions, setLocalInstitutions] = useState<NamedOption[]>([]);
  const [localCategories, setLocalCategories] = useState<NamedOption[]>([]);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [accountChoice, setAccountChoice] = useState<string | null>(null);
  const [categoryChoice, setCategoryChoice] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const managedAccounts = useMemo(
    () =>
      mergeById(
        accounts.map((account) => ({ id: account.id, name: account.name, purpose: account.purpose })),
        localAccounts,
      ),
    [accounts, localAccounts],
  );
  const managedInstitutions = useMemo(() => mergeById(institutions, localInstitutions), [institutions, localInstitutions]);
  const managedCategories = useMemo(() => mergeById(expenseCategories, localCategories), [expenseCategories, localCategories]);

  const selectedAccountId =
    accountChoice && managedAccounts.some((account) => account.id === accountChoice)
      ? accountChoice
      : managedAccounts[0]?.id || ADD_ACCOUNT_OPTION;
  const selectedCategoryId =
    categoryChoice && managedCategories.some((category) => category.id === categoryChoice)
      ? categoryChoice
      : managedCategories[0]?.id || ADD_EXPENSE_CATEGORY_OPTION;

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCategoryError(null);
    const form = event.currentTarget;
    try {
      const category = await createExpenseCategoryAction(new FormData(form));
      setLocalCategories((current) => mergeById(current, [category]));
      setCategoryChoice(category.id);
      setIsCategoryModalOpen(false);
      form.reset();
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Unable to save category.");
    }
  }

  function onAccountSelectChange(value: string) {
    setAccountChoice(value);
    if (value === ADD_ACCOUNT_OPTION) setIsAccountModalOpen(true);
  }

  function onCategorySelectChange(value: string) {
    setCategoryChoice(value);
    if (value === ADD_EXPENSE_CATEGORY_OPTION) setIsCategoryModalOpen(true);
  }

  function onAccountCreated(account: AccountOption) {
    setLocalAccounts((current) => mergeById(current, [account]));
    setAccountChoice(account.id);
  }

  function onInstitutionCreated(institution: NamedOption) {
    setLocalInstitutions((current) => mergeById(current, [institution]));
  }

  const accountOptions = useMemo(
    () =>
      managedAccounts.length === 0
        ? [{ label: "Add account to continue", value: ADD_ACCOUNT_OPTION }]
        : [
            ...managedAccounts.map((account) => ({ label: account.name, value: account.id })),
            { label: "Add Account", value: ADD_ACCOUNT_OPTION },
          ],
    [managedAccounts],
  );
  const categoryOptions = useMemo(
    () => buildNamedEntityOptions(managedCategories, "Add category to continue", ADD_EXPENSE_CATEGORY_OPTION, "Add Category"),
    [managedCategories],
  );
  const hasRealAccount = hasRealSelection(managedAccounts.length, selectedAccountId, ADD_ACCOUNT_OPTION);
  const hasRealCategory = hasRealSelection(managedCategories.length, selectedCategoryId, ADD_EXPENSE_CATEGORY_OPTION);
  const helperText = [
    managedAccounts.length === 0 ? "No accounts yet. Select Add Account in the account field to create one." : "",
    !hasRealCategory ? "Select a category to enable save." : "",
    !hasRealAccount ? "Select an account to enable save." : "",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    managedAccounts,
    managedInstitutions,
    accountOptions,
    categoryOptions,
    selectedAccountId,
    selectedCategoryId,
    hasRealAccount,
    hasRealCategory,
    helperText,
    isAccountModalOpen,
    setIsAccountModalOpen,
    isCategoryModalOpen,
    setIsCategoryModalOpen,
    categoryError,
    setCategoryError,
    handleCategorySubmit,
    onAccountSelectChange,
    onCategorySelectChange,
    onAccountCreated,
    onInstitutionCreated,
  };
}
