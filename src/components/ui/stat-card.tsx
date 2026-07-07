import type { ReactNode } from "react";
import { StatusPill, type StatusPillTone } from "@/components/ui/status-pill";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  delta?: { text: string; tone: StatusPillTone };
  icon?: ReactNode;
  className?: string;
}

/**
 * Compact key-figure card for dashboards and report summaries.
 * Value uses the serif display face per the UX style guide.
 */
export function StatCard({ label, value, hint, delta, icon, className }: StatCardProps) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-2xl border border-line/80 bg-surface/90 p-5 shadow-sm ${className || ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-foreground/60 uppercase">{label}</p>
        {icon ? <span aria-hidden className="text-accent">{icon}</span> : null}
      </div>
      <p className="font-serif text-3xl leading-tight">{value}</p>
      {delta || hint ? (
        <div className="flex flex-wrap items-center gap-2">
          {delta ? <StatusPill tone={delta.tone}>{delta.text}</StatusPill> : null}
          {hint ? <p className="text-xs text-foreground/60">{hint}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
