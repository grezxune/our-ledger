import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Friendly empty/onboarding state with a clear next action.
 * Use whenever a list or report has no data yet so screens never dead-end.
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center ${className || ""}`}
    >
      {icon ? (
        <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-accent/12 text-accent">
          {icon}
        </span>
      ) : null}
      <p className="font-serif text-xl">{title}</p>
      {description ? <p className="max-w-md text-sm text-foreground/65">{description}</p> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
