"use client";

import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { ActionMenu, type ActionMenuItem } from "@/components/ui/action-menu";

/**
 * Ghost-style inline entry input treatment for under-table add rows:
 * square corners, no background block, bottom-border-only focus.
 */
export const INLINE_INPUT_CLASS =
  "h-8 border-0 border-b border-line bg-transparent px-0 py-0 leading-5 ring-0 focus:border-b-accent focus:ring-0 focus-visible:ring-0";

/** Inline select variant of {@link INLINE_INPUT_CLASS}. */
export const INLINE_SELECT_CLASS =
  "flex h-8 items-center border-0 border-b border-line bg-transparent px-0 py-0 pr-7 leading-5 ring-0 focus:border-b-accent focus:ring-0 focus-visible:ring-0";

export interface PlanningColumn {
  label: string;
  widthClass?: string;
  align?: "left" | "right";
  srOnly?: boolean;
}

/**
 * Standard dense planning-table header row with subtle divider.
 * The final column is expected to be a right-aligned actions column.
 */
export function PlanningTableHead({ columns }: { columns: PlanningColumn[] }) {
  return (
    <thead>
      <tr className="border-b border-line text-left text-xs uppercase tracking-[0.08em] text-foreground/70">
        {columns.map((column) => (
          <th
            className={[
              column.widthClass || "",
              "py-2",
              column.align === "right" ? "pr-0 text-right" : "pr-2",
            ].join(" ")}
            key={column.label}
            scope="col"
          >
            {column.srOnly ? <span className="sr-only">{column.label}</span> : column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

interface RowActionsMenuProps {
  name: string;
  onEdit?: () => void;
  onDelete: () => void;
}

/**
 * Standard 3-dot row action menu (edit + delete) for planning tables and lists.
 */
export function RowActionsMenu({ name, onEdit, onDelete }: RowActionsMenuProps) {
  const items: ActionMenuItem[] = [];
  if (onEdit) {
    items.push({ id: `edit-${name}`, label: "Edit", icon: <Pencil className="size-4" />, onSelect: onEdit });
  }
  items.push({
    id: `delete-${name}`,
    label: "Delete",
    icon: <Trash2 className="size-4" />,
    onSelect: onDelete,
    tone: "danger",
  });

  return (
    <div className="flex justify-end">
      <ActionMenu items={items} menuAriaLabel={`Actions for ${name}`} triggerAriaLabel={`Open actions for ${name}`} />
    </div>
  );
}

interface MobileRowCardProps {
  title: string;
  lines: Array<string | null | undefined>;
  note?: string;
  actions?: ReactNode;
}

/**
 * Compact stacked row for the mobile (`< md`) fallback of dense planning tables.
 */
export function MobileRowCard({ title, lines, note, actions }: MobileRowCardProps) {
  return (
    <li className="rounded-xl border border-line p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium">{title}</p>
          {lines
            .filter((line): line is string => Boolean(line))
            .map((line) => (
              <p className="text-xs text-foreground/75" key={line}>
                {line}
              </p>
            ))}
          {note ? <p className="text-xs text-foreground/70">{note}</p> : null}
        </div>
        {actions}
      </div>
    </li>
  );
}

interface PlanningSectionProps {
  title: string;
  description: string;
  aside?: ReactNode;
  children: ReactNode;
}

/**
 * Bordered section shell for monthly actuals capture groups on the report.
 */
export function PlanningSection({ title, description, aside, children }: PlanningSectionProps) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold tracking-tight">{title}</h4>
          <p className="text-xs text-foreground/70">{description}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

interface PlanningTotalRowProps {
  label: string;
  value: string;
  /** Number of leading cells the label should span before the value cell. */
  labelSpan: number;
  /** Number of trailing cells after the value cell (usually the actions column). */
  trailingSpan?: number;
}

/**
 * Emphasized totals row rendered at the bottom of a planning table body.
 */
export function PlanningTotalRow({ label, value, labelSpan, trailingSpan = 1 }: PlanningTotalRowProps) {
  return (
    <tr className="border-t border-line text-sm font-semibold">
      <td className="py-2 pr-2" colSpan={labelSpan}>
        {label}
      </td>
      <td className="py-2 pr-2 tabular-nums">{value}</td>
      {trailingSpan > 0 ? <td colSpan={trailingSpan} /> : null}
    </tr>
  );
}
