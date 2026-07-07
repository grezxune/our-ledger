import { formatCents, formatSignedCents } from "@/lib/format/currency";
import { StatusPill } from "@/components/ui/status-pill";

interface VarianceBarProps {
  label: string;
  expectedCents: number;
  actualCents: number;
  currency: string;
  /**
   * Whether a higher actual is good news (income) or bad news (expenses).
   */
  higherIsBetter?: boolean;
  className?: string;
}

/**
 * Horizontal expected-vs-actual comparison with a variance chip.
 * The actual bar is tinted positive/critical based on whether the
 * variance direction is favorable for this line.
 */
export function VarianceBar({
  label,
  expectedCents,
  actualCents,
  currency,
  higherIsBetter = false,
  className,
}: VarianceBarProps) {
  const varianceCents = actualCents - expectedCents;
  const favorable = varianceCents === 0 ? null : higherIsBetter ? varianceCents > 0 : varianceCents < 0;
  const max = Math.max(expectedCents, actualCents, 1);
  const expectedWidth = Math.max((expectedCents / max) * 100, expectedCents > 0 ? 2 : 0);
  const actualWidth = Math.max((actualCents / max) * 100, actualCents > 0 ? 2 : 0);
  const actualBarClass =
    favorable === null ? "bg-accent" : favorable ? "bg-positive" : "bg-critical";
  const varianceTone = favorable === null ? "neutral" : favorable ? "positive" : "critical";
  const varianceText =
    varianceCents === 0 ? "On plan" : `${formatSignedCents(varianceCents, currency)} vs plan`;

  return (
    <div className={`flex flex-col gap-2 ${className || ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold">{label}</p>
        <StatusPill tone={varianceTone}>{varianceText}</StatusPill>
      </div>
      <div className="flex flex-col gap-1.5">
        <BarRow
          caption="Expected"
          amountText={formatCents(expectedCents, currency)}
          widthPercent={expectedWidth}
          barClass="bg-foreground/25"
        />
        <BarRow
          caption="Actual"
          amountText={formatCents(actualCents, currency)}
          widthPercent={actualWidth}
          barClass={actualBarClass}
        />
      </div>
    </div>
  );
}

function BarRow({
  caption,
  amountText,
  widthPercent,
  barClass,
}: {
  caption: string;
  amountText: string;
  widthPercent: number;
  barClass: string;
}) {
  return (
    <div className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-2">
      <span className="text-xs text-foreground/60">{caption}</span>
      <span className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <span
          aria-hidden
          className={`block h-full rounded-full transition-[width] duration-300 ${barClass}`}
          style={{ width: `${Math.min(widthPercent, 100)}%` }}
        />
      </span>
      <span className="text-xs font-medium tabular-nums">{amountText}</span>
    </div>
  );
}
