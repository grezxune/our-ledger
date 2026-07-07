import type { StatusPillTone } from "@/components/ui/status-pill";
import { formatSignedCents } from "@/lib/format/currency";

/**
 * Resolves the semantic tone for a plan-vs-actual variance.
 * A favorable variance (income above plan, spending below plan) is `positive`,
 * an unfavorable variance is `critical`, and on-plan is `neutral`.
 */
export function varianceTone(varianceCents: number, higherIsBetter: boolean): StatusPillTone {
  if (varianceCents === 0) {
    return "neutral";
  }
  const favorable = higherIsBetter ? varianceCents > 0 : varianceCents < 0;
  return favorable ? "positive" : "critical";
}

/**
 * Builds the text + tone pair for a variance chip ("+$120.00 vs plan").
 */
export function varianceChip(
  varianceCents: number,
  higherIsBetter: boolean,
  currency: string,
): { text: string; tone: StatusPillTone } {
  return {
    text: varianceCents === 0 ? "On plan" : `${formatSignedCents(varianceCents, currency)} vs plan`,
    tone: varianceTone(varianceCents, higherIsBetter),
  };
}

/**
 * Resolves the tone for an expected-remaining figure: positive when the plan
 * leaves money over (>= 0), critical when the plan overspends.
 */
export function remainingTone(remainingCents: number): StatusPillTone {
  return remainingCents >= 0 ? "positive" : "critical";
}
