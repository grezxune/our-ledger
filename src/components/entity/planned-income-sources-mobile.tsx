"use client";

import { CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CurrencyInputField, InputField, SelectField } from "@/components/ui/field";
import {
  formatIncomeCurrency,
  toCadenceLabel,
  toMonthlyCents,
} from "@/components/entity/planned-income-source-format";
import { MobileRowCard, RowActionsMenu } from "@/components/entity/planning-table";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import type { BudgetIncomeSource } from "@/lib/domain/types";

interface PlannedIncomeSourcesMobileProps {
  incomeSources: BudgetIncomeSource[];
  currency: string;
  nameInputId: string;
  addIncomeSourceAction: (formData: FormData) => Promise<void>;
  onEdit: (incomeSourceId: string) => void;
  onDelete: (incomeSource: BudgetIncomeSource) => void;
}

/**
 * Stacked mobile fallback for the planned income table: vertical add form
 * plus compact row cards, per the planning-table responsive standard.
 */
export function PlannedIncomeSourcesMobile({
  incomeSources,
  currency,
  nameInputId,
  addIncomeSourceAction,
  onEdit,
  onDelete,
}: PlannedIncomeSourcesMobileProps) {
  return (
    <div className="md:hidden">
      <form action={addIncomeSourceAction} className="mt-3 grid gap-2">
        <InputField autoComplete="off" id={nameInputId} label="Source name" name="name" placeholder="Source name" required />
        <div className="grid gap-2 sm:grid-cols-2">
          <CurrencyInputField label="Amount" min="0.01" name="amount" placeholder="0.00" required step="0.01" />
          <SelectField defaultValue="monthly" label="Cadence" name="cadence" options={[...BUDGET_PERIOD_OPTIONS]} />
        </div>
        <InputField autoComplete="off" label="Notes" name="notes" placeholder="Notes (optional)" />
        <div className="flex justify-end">
          <Button ariaLabel="Add income source" startIcon={<CirclePlus className="size-4" />} type="submit">
            Add income source
          </Button>
        </div>
      </form>

      {incomeSources.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {incomeSources.map((item) => (
            <MobileRowCard
              actions={<RowActionsMenu name={item.name} onDelete={() => onDelete(item)} onEdit={() => onEdit(item.id)} />}
              key={item.id}
              lines={[
                `${formatIncomeCurrency(item.amountCents, currency)} · ${toCadenceLabel(item.cadence)}`,
                `${formatIncomeCurrency(toMonthlyCents(item.amountCents, item.cadence), currency)} monthly`,
              ]}
              note={item.notes}
              title={item.name}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
