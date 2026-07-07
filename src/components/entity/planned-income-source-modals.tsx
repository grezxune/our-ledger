"use client";

import { Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { CurrencyInputField, InputField, SelectField, TextareaField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toAmountInputValue } from "@/components/entity/planned-income-source-format";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import type { BudgetIncomeSource } from "@/lib/domain/types";

interface PlannedIncomeSourceModalsProps {
  editingIncomeSource: BudgetIncomeSource | null;
  pendingDeleteIncomeSource: BudgetIncomeSource | null;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onSubmitEdit: (formData: FormData) => Promise<void>;
  removeIncomeSourceAction: (incomeSourceId: string) => Promise<void>;
}

/**
 * Edit modal and delete confirmation for planned income source rows.
 */
export function PlannedIncomeSourceModals({
  editingIncomeSource,
  pendingDeleteIncomeSource,
  onCloseEdit,
  onCloseDelete,
  onSubmitEdit,
  removeIncomeSourceAction,
}: PlannedIncomeSourceModalsProps) {
  return (
    <>
      <Modal onClose={onCloseEdit} open={Boolean(editingIncomeSource)} title="Edit income source">
        {editingIncomeSource ? (
          <form action={onSubmitEdit} className="grid gap-3" key={`edit-${editingIncomeSource.id}`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <InputField defaultValue={editingIncomeSource.name} label="Source Name" name="name" required />
              <CurrencyInputField
                defaultValue={toAmountInputValue(editingIncomeSource.amountCents)}
                label="Amount"
                min="0.01"
                name="amount"
                required
                step="0.01"
              />
              <SelectField
                defaultValue={editingIncomeSource.cadence}
                label="Cadence"
                name="cadence"
                options={[...BUDGET_PERIOD_OPTIONS]}
              />
            </div>
            <TextareaField defaultValue={editingIncomeSource.notes || ""} label="Notes" name="notes" rows={2} />
            <div className="flex flex-wrap gap-2">
              <Button ariaLabel="Save income source changes" startIcon={<Save className="size-4" />} type="submit">
                Save changes
              </Button>
              <Button
                ariaLabel="Cancel income source form"
                onClick={onCloseEdit}
                startIcon={<X className="size-4" />}
                type="button"
                variant="secondary"
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmationModal
        confirmFormAction={
          pendingDeleteIncomeSource ? removeIncomeSourceAction.bind(null, pendingDeleteIncomeSource.id) : undefined
        }
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Delete income source"
        description={
          pendingDeleteIncomeSource
            ? `This permanently removes "${pendingDeleteIncomeSource.name}" from your plan.`
            : "This permanently removes this income source from your plan."
        }
        onClose={onCloseDelete}
        open={Boolean(pendingDeleteIncomeSource)}
        title="Delete income source?"
      />
    </>
  );
}
