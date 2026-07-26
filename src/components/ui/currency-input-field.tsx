"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { formatCurrencyInput, normalizeCurrencyInput } from "@/lib/currency-input";

type CornerStyle = "default" | "none";

interface CurrencyInputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "type" | "value"> {
  label: string;
  labelHidden?: boolean;
  cornerStyle?: CornerStyle;
  defaultValue?: string | number;
}

/**
 * Styled money input that auto-formats dollars with a `$` prefix and grouping separators.
 */
export function CurrencyInputField({
  label,
  className,
  labelHidden = false,
  cornerStyle = "default",
  defaultValue,
  placeholder,
  onBlur,
  onChange,
  inputMode,
  ...props
}: CurrencyInputFieldProps) {
  const cornersClass = cornerStyle === "none" ? "rounded-none" : "rounded-xl";
  const initialValue =
    defaultValue === undefined || defaultValue === null || defaultValue === ""
      ? ""
      : formatCurrencyInput(String(defaultValue), { padDecimals: true });
  const [displayValue, setDisplayValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;

  // The input is internally controlled, so a native form reset (including the
  // automatic reset React performs after a successful form action) must also
  // restore the display state or the stale value lingers.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) {
      return;
    }
    const handleReset = () => setDisplayValue(initialValueRef.current);
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);
  const resolvedPlaceholder = useMemo(() => {
    if (typeof placeholder !== "string") {
      return placeholder;
    }

    const normalized = normalizeCurrencyInput(placeholder);
    return normalized ? formatCurrencyInput(normalized, { padDecimals: true }) : placeholder;
  }, [placeholder]);

  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className={labelHidden ? "sr-only" : "font-medium"}>{label}</span>
      <input
        {...props}
        className={`${cornersClass} border border-line bg-surface px-3 py-2 text-sm outline-none ring-accent-strong focus:ring-2 ${className || ""}`}
        defaultValue={undefined}
        ref={inputRef}
        inputMode={inputMode || "decimal"}
        onBlur={(event) => {
          const nextValue = formatCurrencyInput(event.currentTarget.value, { padDecimals: true });
          event.currentTarget.value = nextValue;
          setDisplayValue(nextValue);
          onBlur?.(event);
        }}
        onChange={(event) => {
          const nextValue = formatCurrencyInput(event.currentTarget.value);
          event.currentTarget.value = nextValue;
          setDisplayValue(nextValue);
          onChange?.(event);
        }}
        placeholder={resolvedPlaceholder}
        type="text"
        value={displayValue}
      />
    </label>
  );
}
