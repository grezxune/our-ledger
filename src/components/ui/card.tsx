import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shared card surface for dashboard panels and forms.
 * Uses a single hairline border (no competing shadow) so stacked cards stay quiet.
 */
export function Card({ title, description, action, children, className }: CardProps) {
  const hasHeader = Boolean(title || description || action);

  return (
    <section className={`rounded-lg border border-line bg-surface p-6 ${className || ""}`}>
      {hasHeader ? (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title ? <h2 className="text-base font-semibold tracking-tight">{title}</h2> : null}
            {description ? <p className="mt-1 text-sm text-foreground/60">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
