import type { PlanningColumn } from "@/components/entity/planning-table";

/**
 * Shared column widths for the expected-expense sheet so the data table and the
 * inline planner entry table stay visually aligned as one continuous surface.
 */
export const RECURRING_EXPENSE_WIDTHS = {
  name: "w-[22%]",
  category: "w-[14%]",
  account: "w-[14%]",
  amount: "w-[12%]",
  cadence: "w-[10%]",
  monthly: "w-[12%]",
  autoPay: "w-[10%]",
} as const;

/** Header column definitions for the expected-expense planning table. */
export const RECURRING_EXPENSE_COLUMNS: PlanningColumn[] = [
  { label: "Expense", widthClass: RECURRING_EXPENSE_WIDTHS.name },
  { label: "Category", widthClass: RECURRING_EXPENSE_WIDTHS.category },
  { label: "Account", widthClass: RECURRING_EXPENSE_WIDTHS.account },
  { label: "Amount", widthClass: RECURRING_EXPENSE_WIDTHS.amount },
  { label: "Cadence", widthClass: RECURRING_EXPENSE_WIDTHS.cadence },
  { label: "Monthly", widthClass: RECURRING_EXPENSE_WIDTHS.monthly },
  { label: "Auto-pay", widthClass: RECURRING_EXPENSE_WIDTHS.autoPay },
  { label: "Row actions", widthClass: "w-10", align: "right", srOnly: true },
];

/** Fixed element ids used to focus the planner entry row from empty-state CTAs. */
export const RECURRING_EXPENSE_NAME_INPUT_ID = "add-recurring-expense-name";
export const RECURRING_EXPENSE_NAME_INPUT_MOBILE_ID = "add-recurring-expense-name-mobile";
