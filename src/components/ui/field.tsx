import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { CurrencyInputField } from "@/components/ui/currency-input-field";
import { SelectField } from "@/components/ui/select-field";

type CornerStyle = "default" | "none";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  labelHidden?: boolean;
  cornerStyle?: CornerStyle;
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  labelHidden?: boolean;
  cornerStyle?: CornerStyle;
}

/**
 * Styled label + input pair.
 */
export function InputField({
  label,
  className,
  labelHidden = false,
  cornerStyle = "default",
  ...props
}: InputFieldProps) {
  const cornersClass = cornerStyle === "none" ? "rounded-none" : "rounded-md";
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className={labelHidden ? "sr-only" : "font-medium text-foreground/80"}>{label}</span>
      <input
        {...props}
        className={`${cornersClass} border border-line-strong bg-surface px-3 py-2 text-base outline-none transition-colors placeholder:text-foreground/35 focus:border-accent focus:ring-2 focus:ring-accent-strong/25 disabled:bg-surface-muted disabled:text-foreground/50 sm:text-sm ${className || ""}`}
      />
    </label>
  );
}

/**
 * Styled label + textarea pair.
 */
export function TextareaField({
  label,
  className,
  labelHidden = false,
  cornerStyle = "default",
  ...props
}: TextareaFieldProps) {
  const cornersClass = cornerStyle === "none" ? "rounded-none" : "rounded-md";
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className={labelHidden ? "sr-only" : "font-medium text-foreground/80"}>{label}</span>
      <textarea
        {...props}
        className={`${cornersClass} border border-line-strong bg-surface px-3 py-2 text-base outline-none transition-colors placeholder:text-foreground/35 focus:border-accent focus:ring-2 focus:ring-accent-strong/25 disabled:bg-surface-muted disabled:text-foreground/50 sm:text-sm ${className || ""}`}
      />
    </label>
  );
}

export { SelectField };
export { CheckboxField };
export { CurrencyInputField };
