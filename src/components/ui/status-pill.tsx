import type { ReactNode } from "react";

export type StatusPillTone = "neutral" | "accent" | "positive" | "warning" | "critical";

interface StatusPillProps {
  tone?: StatusPillTone;
  children: ReactNode;
  className?: string;
}

const toneStyles: Record<StatusPillTone, string> = {
  neutral: "bg-surface-muted text-foreground/80",
  accent: "bg-accent/15 text-accent-strong",
  positive: "bg-positive-soft text-positive",
  warning: "bg-warning-soft text-warning",
  critical: "bg-critical-soft text-critical",
};

/**
 * Small tonal label for statuses, roles, and variance chips.
 * Pairs color with text so state is never conveyed by color alone.
 */
export function StatusPill({ tone = "neutral", children, className }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneStyles[tone]} ${className || ""}`}
    >
      {children}
    </span>
  );
}
