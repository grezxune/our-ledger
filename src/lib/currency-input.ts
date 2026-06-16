interface FormatCurrencyInputOptions {
  padDecimals?: boolean;
}

function addThousandsSeparators(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Normalizes freeform money text into a plain decimal number string.
 */
export function normalizeCurrencyInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  const isNegative = trimmed.startsWith("-");
  const unsigned = trimmed.replace(/[^0-9.]/g, "");
  const [rawIntegerPart = "", ...decimalParts] = unsigned.split(".");
  const hasDecimalPoint = unsigned.includes(".");
  const integerDigits = rawIntegerPart.replace(/^0+(?=\d)/, "");
  const decimalDigits = decimalParts.join("").slice(0, 2);
  const hasDigits = Boolean(integerDigits || decimalDigits);

  if (!hasDigits) {
    return isNegative ? "-" : "";
  }

  const normalizedInteger = integerDigits || "0";
  const decimalSuffix = hasDecimalPoint ? `.${decimalDigits}` : "";
  return `${isNegative ? "-" : ""}${normalizedInteger}${decimalSuffix}`;
}

/**
 * Formats normalized money text with a dollar sign and grouping separators.
 */
export function formatCurrencyInput(value: string, options: FormatCurrencyInputOptions = {}): string {
  const normalized = normalizeCurrencyInput(value);
  if (!normalized) {
    return "";
  }
  if (normalized === "-") {
    return "-";
  }

  const isNegative = normalized.startsWith("-");
  const unsigned = isNegative ? normalized.slice(1) : normalized;
  const [integerPart = "0", decimalPart = ""] = unsigned.split(".");
  const hasDecimalPoint = unsigned.includes(".");
  const paddedDecimalPart = options.padDecimals ? decimalPart.padEnd(2, "0").slice(0, 2) : decimalPart;
  const decimalSuffix = options.padDecimals
    ? `.${paddedDecimalPart}`
    : hasDecimalPoint
      ? `.${decimalPart}`
      : "";

  return `${isNegative ? "-" : ""}$${addThousandsSeparators(integerPart)}${decimalSuffix}`;
}

/**
 * Parses money text from a form field into a JavaScript number.
 */
export function parseCurrencyInput(value: FormDataEntryValue | string | null | undefined): number {
  const normalized = normalizeCurrencyInput(String(value ?? ""));
  if (!normalized || normalized === "-") {
    return Number.NaN;
  }

  const numericValue = normalized.endsWith(".") ? normalized.slice(0, -1) : normalized;
  return Number(numericValue);
}
