import {
  Children,
  cloneElement,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { Tooltip } from "@/components/ui/tooltip";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  iconOnly?: boolean;
  unstyled?: boolean;
  asChild?: boolean;
  tooltip?: string;
  ariaLabel?: string;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** Filled/bordered treatments for standard text buttons. */
const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary: "bg-action-primary text-action-primary-foreground hover:bg-action-primary-hover shadow-sm",
  secondary: "border border-line-strong bg-surface text-foreground hover:bg-surface-muted",
  ghost: "text-foreground/70 hover:bg-surface-muted hover:text-foreground",
  danger: "bg-critical text-white hover:brightness-90 shadow-sm",
};

/** Transparent treatments for standalone icon controls, per UxStyle icon rules. */
const ICON_STYLES: Record<ButtonVariant, string> = {
  primary: "text-accent-strong hover:bg-accent-soft",
  secondary: "text-foreground/60 hover:bg-surface-muted hover:text-foreground",
  ghost: "text-foreground/60 hover:bg-surface-muted hover:text-foreground",
  danger: "text-critical hover:bg-critical-soft",
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-sm",
  md: "h-9 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-6 text-base",
};

const ICON_SIZE_STYLES: Record<ButtonSize, string> = {
  sm: "size-8",
  md: "size-9",
  lg: "size-11",
};

/**
 * Shared button component covering every text and icon action in the app.
 *
 * Variants map to intent (primary action, neutral action, quiet action, destructive).
 * Icon-only controls render transparent with a hover wash so they never read as
 * a second competing filled button.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  startIcon,
  endIcon,
  iconOnly = false,
  unstyled = false,
  asChild = false,
  tooltip,
  ariaLabel,
  "aria-label": ariaLabelProp,
  ...props
}: ButtonProps) {
  const content = (
    <>
      {startIcon ? <span aria-hidden>{startIcon}</span> : null}
      {children}
      {endIcon ? <span aria-hidden>{endIcon}</span> : null}
    </>
  );

  const base = iconOnly
    ? `inline-flex ${ICON_SIZE_STYLES[size]} shrink-0 items-center justify-center rounded-md transition-colors ${FOCUS_RING} disabled:pointer-events-none disabled:opacity-45`
    : `inline-flex items-center justify-center rounded-md ${SIZE_STYLES[size]} font-medium transition-colors ${FOCUS_RING} disabled:pointer-events-none disabled:opacity-50`;

  const buttonClass = [
    unstyled ? "" : base,
    unstyled ? "" : iconOnly ? ICON_STYLES[variant] : VARIANT_STYLES[variant],
    className || "",
  ]
    .filter(Boolean)
    .join(" ");
  const label = ariaLabel || ariaLabelProp;

  const button = asChild
    ? (() => {
        const child = Children.only(children);
        if (!isValidElement(child)) {
          throw new Error("Button with asChild requires a single valid React element child.");
        }
        const element = child as ReactElement<{ className?: string; "aria-label"?: string }>;
        const nextProps: { className: string; "aria-label"?: string } & Record<string, unknown> = {
          ...props,
          className: [buttonClass, element.props.className || ""].join(" "),
        };
        const resolvedLabel = label || element.props["aria-label"];
        if (resolvedLabel) {
          nextProps["aria-label"] = resolvedLabel;
        }
        return cloneElement(element, nextProps);
      })()
    : (
        <button {...props} aria-label={label} className={buttonClass}>
          {content}
        </button>
      );

  if (!tooltip) {
    return button;
  }

  return <Tooltip content={tooltip}>{button}</Tooltip>;
}
