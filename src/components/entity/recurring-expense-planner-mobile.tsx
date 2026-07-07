"use client";

import { CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckboxField, CurrencyInputField, InputField, SelectField } from "@/components/ui/field";
import { RECURRING_EXPENSE_NAME_INPUT_MOBILE_ID } from "@/components/entity/recurring-expense-columns";
import type { useExpensePlannerOptions } from "@/components/entity/use-expense-planner-options";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";

type ExpensePlannerOptions = ReturnType<typeof useExpensePlannerOptions>;

interface RecurringExpensePlannerMobileProps {
  planner: ExpensePlannerOptions;
  addRecurringExpenseAction: (formData: FormData) => Promise<void>;
}

/**
 * Stacked mobile (`< md`) entry form for adding expected expenses, mirroring
 * the desktop inline planner row's fields and validation affordances.
 */
export function RecurringExpensePlannerMobile({ planner, addRecurringExpenseAction }: RecurringExpensePlannerMobileProps) {
  return (
    <form action={addRecurringExpenseAction} className="mt-3 grid gap-2 md:hidden">
      <InputField
        autoComplete="off"
        id={RECURRING_EXPENSE_NAME_INPUT_MOBILE_ID}
        label="Expense name"
        name="name"
        placeholder="Expense name"
        required
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <SelectField
          label="Expense category"
          name="categoryId"
          onChange={(event) => planner.onCategorySelectChange(event.target.value)}
          options={planner.categoryOptions}
          required
          value={planner.selectedCategoryId}
        />
        <SelectField defaultValue="monthly" label="Cadence" name="cadence" options={[...BUDGET_PERIOD_OPTIONS]} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <SelectField
          label="Paid from account"
          name="accountId"
          onChange={(event) => planner.onAccountSelectChange(event.target.value)}
          options={planner.accountOptions}
          required
          value={planner.selectedAccountId}
        />
        <CurrencyInputField label="Expense amount" min="0.01" name="amount" placeholder="0.00" required step="0.01" />
      </div>
      <CheckboxField label="Auto Pay" name="autoPay" />
      <InputField label="Notes" name="notes" placeholder="Notes (optional)" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-foreground/75">{planner.helperText}</p>
        <Button
          ariaLabel="Add recurring expense"
          disabled={!planner.hasRealAccount || !planner.hasRealCategory}
          startIcon={<CirclePlus className="size-4" />}
          type="submit"
        >
          Add expected expense
        </Button>
      </div>
    </form>
  );
}
