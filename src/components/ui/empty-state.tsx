import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Empty/onboarding state with a clear next action so screens never dead-end.
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center ${className || ""}`}
    >
      {icon ? (
        <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-surface-muted text-foreground/45">
          {icon}
        </span>
      ) : null}
      <div className="space-y-1">
        <p className="text-base font-semibold tracking-tight">{title}</p>
        {description ? <p className="mx-auto max-w-sm text-sm text-foreground/60">{description}</p> : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
