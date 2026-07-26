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
 * Compact key-figure tile for dashboards and report summaries.
 * Figures render with tabular numerals so columns of money stay aligned.
 */
export function StatCard({ label, value, hint, delta, icon, className }: StatCardProps) {
  return (
    <div className={`flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 ${className || ""}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground/60">{label}</p>
        {icon ? <span aria-hidden className="text-foreground/35">{icon}</span> : null}
      </div>
      <p className="tabular-figures text-2xl font-semibold tracking-tight">{value}</p>
      {delta || hint ? (
        <div className="flex flex-wrap items-center gap-2">
          {delta ? <StatusPill tone={delta.tone}>{delta.text}</StatusPill> : null}
          {hint ? <p className="text-xs text-foreground/55">{hint}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
