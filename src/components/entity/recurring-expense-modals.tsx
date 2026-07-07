"use client";

import { useMemo } from "react";
import { Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { CheckboxField, CurrencyInputField, InputField, SelectField, TextareaField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toAmountInputValue } from "@/components/entity/planned-income-source-format";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import type { BudgetRecurringExpense, EntityAccount } from "@/lib/domain/types";

interface NamedEntityOption {
  id: string;
  name: string;
}

interface RecurringExpenseModalsProps {
  editingRecurringExpense: BudgetRecurringExpense | null;
  pendingDeleteExpense: BudgetRecurringExpense | null;
  accounts: EntityAccount[];
  expenseCategories: NamedEntityOption[];
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onSubmitEdit: (formData: FormData) => Promise<void>;
  removeRecurringExpenseAction: (recurringExpenseId: string) => Promise<void>;
}

/**
 * Edit modal and delete confirmation for expected-expense rows, keeping the
 * currently assigned account/category selectable even if it was removed.
 */
export function RecurringExpenseModals({
  editingRecurringExpense,
  pendingDeleteExpense,
  accounts,
  expenseCategories,
  onCloseEdit,
  onCloseDelete,
  onSubmitEdit,
  removeRecurringExpenseAction,
}: RecurringExpenseModalsProps) {
  const accountOptions = useMemo(
    () => accounts.map((account) => ({ label: account.name, value: account.id })),
    [accounts],
  );
  const categoryOptions = useMemo(
    () => expenseCategories.map((category) => ({ label: category.name, value: category.id })),
    [expenseCategories],
  );
  const resolvedAccountOptions = useMemo(() => {
    if (!editingRecurringExpense?.accountId) return accountOptions;
    if (accountOptions.some((option) => option.value === editingRecurringExpense.accountId)) return accountOptions;
    return [
      ...accountOptions,
      { label: editingRecurringExpense.paidFromAccount?.name || "Current account", value: editingRecurringExpense.accountId },
    ];
  }, [accountOptions, editingRecurringExpense]);
  const resolvedCategoryOptions = useMemo(() => {
    if (!editingRecurringExpense?.categoryId) return categoryOptions;
    if (categoryOptions.some((option) => option.value === editingRecurringExpense.categoryId)) return categoryOptions;
    return [
      ...categoryOptions,
      { label: editingRecurringExpense.category || "Current category", value: editingRecurringExpense.categoryId },
    ];
  }, [categoryOptions, editingRecurringExpense]);
  const canSubmitEdit = resolvedAccountOptions.length > 0 && resolvedCategoryOptions.length > 0;

  return (
    <>
      <Modal onClose={onCloseEdit} open={Boolean(editingRecurringExpense)} title="Edit expected expense">
        {editingRecurringExpense ? (
          <form action={onSubmitEdit} className="grid gap-3" key={`edit-${editingRecurringExpense.id}`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField defaultValue={editingRecurringExpense.name} label="Expense Name" name="name" required />
              <CurrencyInputField
                defaultValue={toAmountInputValue(editingRecurringExpense.amountCents)}
                label="Amount"
                min="0.01"
                name="amount"
                required
                step="0.01"
              />
              <SelectField
                defaultValue={editingRecurringExpense.categoryId || resolvedCategoryOptions[0]?.value || ""}
                label="Expense Category"
                name="categoryId"
                options={resolvedCategoryOptions}
                required
              />
              <SelectField
                defaultValue={editingRecurringExpense.accountId || resolvedAccountOptions[0]?.value || ""}
                label="Paid From Account"
                name="accountId"
                options={resolvedAccountOptions}
                required
              />
              <SelectField
                defaultValue={editingRecurringExpense.cadence}
                label="Cadence"
                name="cadence"
                options={[...BUDGET_PERIOD_OPTIONS]}
              />
            </div>
            <CheckboxField defaultChecked={editingRecurringExpense.autoPay} label="Auto Pay" name="autoPay" />
            <TextareaField defaultValue={editingRecurringExpense.notes || ""} label="Notes" name="notes" rows={2} />
            {!canSubmitEdit ? (
              <p className="text-sm text-critical">Add at least one account and expense category before saving changes.</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button ariaLabel="Save recurring expense changes" disabled={!canSubmitEdit} startIcon={<Save className="size-4" />} type="submit">
                Save changes
              </Button>
              <Button ariaLabel="Cancel recurring expense edit" onClick={onCloseEdit} startIcon={<X className="size-4" />} type="button" variant="secondary">
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmationModal
        confirmFormAction={pendingDeleteExpense ? removeRecurringExpenseAction.bind(null, pendingDeleteExpense.id) : undefined}
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Delete expected expense"
        description={
          pendingDeleteExpense
            ? `This permanently removes "${pendingDeleteExpense.name}" from your plan.`
            : "This permanently removes this expected expense from your plan."
        }
        onClose={onCloseDelete}
        open={Boolean(pendingDeleteExpense)}
        title="Delete expected expense?"
      />
    </>
  );
}
