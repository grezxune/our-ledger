const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string): Intl.NumberFormat {
  const code = currency || "USD";
  let formatter = formatterCache.get(code);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatterCache.set(code, formatter);
  }
  return formatter;
}

/**
 * Formats an integer cent amount as a localized currency string.
 */
export function formatCents(amountCents: number, currency = "USD"): string {
  return getFormatter(currency).format(amountCents / 100);
}

/**
 * Formats a cent amount with an explicit leading sign for variance displays.
 * Zero renders without a sign.
 */
export function formatSignedCents(amountCents: number, currency = "USD"): string {
  const formatted = formatCents(Math.abs(amountCents), currency);
  if (amountCents > 0) {
    return `+${formatted}`;
  }
  if (amountCents < 0) {
    return `-${formatted}`;
  }
  return formatted;
}
