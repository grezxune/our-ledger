"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonthLabel, getCurrentMonthKey, shiftMonthKey } from "@/lib/budget/monthly";

interface MonthNavigatorProps {
  month: string;
  onMonthChange: (month: string) => void;
  className?: string;
}

/**
 * Month stepper for the monthly report: previous/next chevrons around the
 * current month label plus a "Today" affordance to jump back to this month.
 */
export function MonthNavigator({ month, onMonthChange, className }: MonthNavigatorProps) {
  const currentMonth = getCurrentMonthKey();
  const isCurrentMonth = month === currentMonth;

  return (
    <div className={`flex flex-wrap items-center gap-1 ${className || ""}`}>
      <Button
        ariaLabel={`Go to previous month, ${formatMonthLabel(shiftMonthKey(month, -1))}`}
        iconOnly
        onClick={() => onMonthChange(shiftMonthKey(month, -1))}
        startIcon={<ChevronLeft className="size-4" />}
        tooltip="Previous month"
        type="button"
        variant="secondary"
      />
      <p aria-live="polite" className="min-w-32 text-center text-base font-semibold tabular-figures">
        {formatMonthLabel(month)}
      </p>
      <Button
        ariaLabel={`Go to next month, ${formatMonthLabel(shiftMonthKey(month, 1))}`}
        iconOnly
        onClick={() => onMonthChange(shiftMonthKey(month, 1))}
        startIcon={<ChevronRight className="size-4" />}
        tooltip="Next month"
        type="button"
        variant="secondary"
      />
      <Button
        ariaLabel="Jump to the current month"
        className="ml-1"
        disabled={isCurrentMonth}
        onClick={() => onMonthChange(currentMonth)}
        startIcon={<CalendarDays className="size-4" />}
        type="button"
        variant="secondary"
      >
        Today
      </Button>
    </div>
  );
}
