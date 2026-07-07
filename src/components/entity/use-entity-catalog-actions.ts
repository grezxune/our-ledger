"use client";

import { useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { normalizeInlineName } from "@/components/entity/budget-optimistic";
import type { BudgetWorkspace } from "@/components/entity/use-budget-workspace";
import { ADD_INSTITUTION_OPTION } from "@/lib/domain/expense-form";
import type { AccountPurpose } from "@/lib/domain/types";

export interface CreatedAccountOption {
  id: string;
  name: string;
  purpose: AccountPurpose;
}

export interface CreatedNamedOption {
  id: string;
  name: string;
}

/**
 * Inline creation actions for the entity catalog (accounts, institutions,
 * expense categories) used by planning-table add-option flows.
 */
export function useEntityCatalogActions(workspace: BudgetWorkspace) {
  const { resolvedEntityId, requireUserId, institutions, expenseCategories } = workspace;
  const createAccount = useMutation(api.accounts.mutations.create);
  const createInstitution = useMutation(api.institutions.mutations.create);
  const createExpenseCategory = useMutation(api.expenseCategories.mutations.create);

  const createAccountAction = useCallback(async (formData: FormData): Promise<CreatedAccountOption> => {
    const institutionId = String(formData.get("institutionId") || "").trim();
    const name = String(formData.get("name") || "Checking Account").trim();
    const purpose = (formData.get("purpose") as AccountPurpose) || "other";
    if (!institutionId || institutionId === ADD_INSTITUTION_OPTION) throw new Error("Please select a valid institution.");
    const accountId = await createAccount({
      userId: requireUserId(),
      entityId: resolvedEntityId,
      input: {
        name,
        currency: String(formData.get("currency") || "USD").trim(),
        purpose,
        institutionId: institutionId as Id<"entityInstitutions">,
      },
    });
    return { id: accountId, name, purpose };
  }, [createAccount, requireUserId, resolvedEntityId]);

  const createInstitutionAction = useCallback(async (formData: FormData): Promise<CreatedNamedOption> => {
    const name = String(formData.get("name") || "").trim();
    if (!name) throw new Error("Institution name is required.");
    try {
      const institutionId = await createInstitution({ userId: requireUserId(), entityId: resolvedEntityId, input: { name } });
      return { id: institutionId, name };
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes("already exists")) throw error;
    }
    const existing = institutions.find((institution) => normalizeInlineName(institution.name) === normalizeInlineName(name));
    if (!existing) throw new Error("Unable to resolve the existing institution.");
    return { id: existing.id, name: existing.name };
  }, [createInstitution, institutions, requireUserId, resolvedEntityId]);

  const createExpenseCategoryAction = useCallback(async (formData: FormData): Promise<CreatedNamedOption> => {
    const name = String(formData.get("name") || "").trim();
    if (!name) throw new Error("Category name is required.");
    try {
      const categoryId = await createExpenseCategory({ userId: requireUserId(), entityId: resolvedEntityId, input: { name } });
      return { id: categoryId, name };
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes("already exists")) throw error;
    }
    const existing = expenseCategories.find((category) => normalizeInlineName(category.name) === normalizeInlineName(name));
    if (!existing) throw new Error("Unable to resolve the existing expense category.");
    return { id: existing.id, name: existing.name };
  }, [createExpenseCategory, expenseCategories, requireUserId, resolvedEntityId]);

  return { createAccountAction, createInstitutionAction, createExpenseCategoryAction };
}
