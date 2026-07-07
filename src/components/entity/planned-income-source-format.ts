import { normalizeBudgetAmountCents } from "@/lib/budget/math";
import { formatCents } from "@/lib/format/currency";
import type { BudgetPeriod } from "@/lib/domain/types";

/**
 * Converts an integer cent amount into the decimal string used by form inputs.
 */
export function toAmountInputValue(amountCents: number): string {
  return (amountCents / 100).toFixed(2);
}

/**
 * Capitalizes a cadence value for table display.
 */
export function toCadenceLabel(cadence: BudgetPeriod): string {
  return `${cadence.slice(0, 1).toUpperCase()}${cadence.slice(1)}`;
}

/**
 * Formats a cent amount for planning tables via the shared currency formatter.
 */
export function formatIncomeCurrency(amountCents: number, currency: string): string {
  return formatCents(amountCents, currency);
}

/**
 * Normalizes a planned line item to its monthly-equivalent cent amount.
 */
export function toMonthlyCents(amountCents: number, cadence: BudgetPeriod): number {
  return normalizeBudgetAmountCents(amountCents, cadence, "monthly");
}
