"use client";

import { Save, X } from "lucide-react";
import { AddAccountModal } from "@/components/entity/add-account-modal";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { AccountOption, NamedOption, useExpensePlannerOptions } from "@/components/entity/use-expense-planner-options";

type ExpensePlannerOptions = ReturnType<typeof useExpensePlannerOptions>;

interface RecurringExpensePlannerModalsProps {
  planner: ExpensePlannerOptions;
  entityCurrency: string;
  createAccountAction: (formData: FormData) => Promise<AccountOption>;
  createInstitutionAction: (formData: FormData) => Promise<NamedOption>;
}

/**
 * Add-category and add-account modal flows launched from the planner's
 * select-field CTA options.
 */
export function RecurringExpensePlannerModals({
  planner,
  entityCurrency,
  createAccountAction,
  createInstitutionAction,
}: RecurringExpensePlannerModalsProps) {
  function closeCategoryModal() {
    planner.setCategoryError(null);
    planner.setIsCategoryModalOpen(false);
  }

  return (
    <>
      <Modal onClose={closeCategoryModal} open={planner.isCategoryModalOpen} title="Add Expense Category">
        <form className="grid gap-3" onSubmit={planner.handleCategorySubmit}>
          <InputField label="Category Name" name="name" required />
          {planner.categoryError ? <p className="text-sm text-critical">{planner.categoryError}</p> : null}
          <div className="flex gap-2">
            <Button ariaLabel="Save expense category" startIcon={<Save className="size-4" />} type="submit">
              Save Category
            </Button>
            <Button ariaLabel="Cancel category creation" onClick={closeCategoryModal} startIcon={<X className="size-4" />} type="button" variant="secondary">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <AddAccountModal
        createAccountAction={createAccountAction}
        createInstitutionAction={createInstitutionAction}
        entityCurrency={entityCurrency}
        institutions={planner.managedInstitutions}
        onAccountCreated={planner.onAccountCreated}
        onClose={() => planner.setIsAccountModalOpen(false)}
        onInstitutionCreated={planner.onInstitutionCreated}
        open={planner.isAccountModalOpen}
      />
    </>
  );
}
