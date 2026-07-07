"use client";

import { CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckboxField, CurrencyInputField, InputField, SelectField } from "@/components/ui/field";
import { INLINE_INPUT_CLASS, INLINE_SELECT_CLASS } from "@/components/entity/planning-table";
import {
  RECURRING_EXPENSE_NAME_INPUT_ID,
  RECURRING_EXPENSE_WIDTHS,
} from "@/components/entity/recurring-expense-columns";
import { RecurringExpensePlannerMobile } from "@/components/entity/recurring-expense-planner-mobile";
import { RecurringExpensePlannerModals } from "@/components/entity/recurring-expense-planner-modals";
import {
  useExpensePlannerOptions,
  type AccountOption,
  type NamedOption,
} from "@/components/entity/use-expense-planner-options";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import type { EntityAccount } from "@/lib/domain/types";

interface RecurringExpensePlannerProps {
  accounts: EntityAccount[];
  institutions: NamedOption[];
  expenseCategories: NamedOption[];
  entityCurrency: string;
  addRecurringExpenseAction: (formData: FormData) => Promise<void>;
  createAccountAction: (formData: FormData) => Promise<AccountOption>;
  createInstitutionAction: (formData: FormData) => Promise<NamedOption>;
  createExpenseCategoryAction: (formData: FormData) => Promise<NamedOption>;
}

/**
 * Inline under-table entry row for the expected-expense sheet with add-option
 * flows for paid-from accounts and expense categories.
 */
export function RecurringExpensePlanner({
  accounts,
  institutions,
  expenseCategories,
  entityCurrency,
  addRecurringExpenseAction,
  createAccountAction,
  createInstitutionAction,
  createExpenseCategoryAction,
}: RecurringExpensePlannerProps) {
  const planner = useExpensePlannerOptions({
    accounts,
    institutions,
    expenseCategories,
    createExpenseCategoryAction,
  });

  return (
    <>
      <RecurringExpensePlannerMobile addRecurringExpenseAction={addRecurringExpenseAction} planner={planner} />

      <form action={addRecurringExpenseAction} className="hidden" id="add-recurring-expense-form" />

      <div className="mt-2 hidden md:block">
        <table className="w-full table-fixed text-sm">
          <tbody>
            <tr className="border-t border-line/50 align-top">
              <td className={`${RECURRING_EXPENSE_WIDTHS.name} px-1 py-1.5`}>
                <InputField
                  autoComplete="off"
                  className={INLINE_INPUT_CLASS}
                  cornerStyle="none"
                  form="add-recurring-expense-form"
                  id={RECURRING_EXPENSE_NAME_INPUT_ID}
                  label="Expense name"
                  labelHidden
                  name="name"
                  placeholder="Expense name"
                  required
                />
              </td>
              <td className={`${RECURRING_EXPENSE_WIDTHS.category} px-1 py-1.5`}>
                <SelectField
                  className={INLINE_SELECT_CLASS}
                  cornerStyle="none"
                  form="add-recurring-expense-form"
                  label="Expense category"
                  labelHidden
                  name="categoryId"
                  onChange={(event) => planner.onCategorySelectChange(event.target.value)}
                  options={planner.categoryOptions}
                  required
                  value={planner.selectedCategoryId}
                />
              </td>
              <td className={`${RECURRING_EXPENSE_WIDTHS.account} px-1 py-1.5`}>
                <SelectField
                  className={INLINE_SELECT_CLASS}
                  cornerStyle="none"
                  form="add-recurring-expense-form"
                  label="Paid from account"
                  labelHidden
                  name="accountId"
                  onChange={(event) => planner.onAccountSelectChange(event.target.value)}
                  options={planner.accountOptions}
                  required
                  value={planner.selectedAccountId}
                />
              </td>
              <td className={`${RECURRING_EXPENSE_WIDTHS.amount} px-1 py-1.5`}>
                <CurrencyInputField
                  className={INLINE_INPUT_CLASS}
                  cornerStyle="none"
                  form="add-recurring-expense-form"
                  label="Expense amount"
                  labelHidden
                  min="0.01"
                  name="amount"
                  placeholder="0.00"
                  required
                  step="0.01"
                />
              </td>
              <td className={`${RECURRING_EXPENSE_WIDTHS.cadence} px-1 py-1.5`}>
                <SelectField
                  className={INLINE_SELECT_CLASS}
                  cornerStyle="none"
                  defaultValue="monthly"
                  form="add-recurring-expense-form"
                  label="Expense cadence"
                  labelHidden
                  name="cadence"
                  options={[...BUDGET_PERIOD_OPTIONS]}
                />
              </td>
              <td className={`${RECURRING_EXPENSE_WIDTHS.monthly} px-1 py-1.5`} />
              <td className={`${RECURRING_EXPENSE_WIDTHS.autoPay} px-1 py-1.5`}>
                <CheckboxField
                  className="h-8 text-xs text-foreground/85"
                  form="add-recurring-expense-form"
                  label="Auto Pay"
                  name="autoPay"
                />
              </td>
              <td className="w-10 px-1 py-1.5 pr-0">
                <div className="flex justify-end">
                  <Button
                    ariaLabel="Add recurring expense"
                    disabled={!planner.hasRealAccount || !planner.hasRealCategory}
                    form="add-recurring-expense-form"
                    iconOnly
                    startIcon={<CirclePlus className="size-4" />}
                    type="submit"
                  >
                    <span className="sr-only">Add recurring expense</span>
                  </Button>
                </div>
              </td>
            </tr>
            <tr className="border-b border-line/50">
              <td className="px-1 pb-1.5" colSpan={8}>
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <InputField
                    className={`${INLINE_INPUT_CLASS} text-xs`}
                    cornerStyle="none"
                    form="add-recurring-expense-form"
                    label="Expense notes"
                    labelHidden
                    name="notes"
                    placeholder="Notes (optional)"
                  />
                  <div className="text-right text-xs text-foreground/75">{planner.helperText}</div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <RecurringExpensePlannerModals
        createAccountAction={createAccountAction}
        createInstitutionAction={createInstitutionAction}
        entityCurrency={entityCurrency}
        planner={planner}
      />
    </>
  );
}
