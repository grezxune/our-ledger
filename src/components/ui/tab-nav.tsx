import Link from "next/link";
import type { ComponentType, Ref } from "react";

type TabLayout = "bar" | "list";

interface TabLinkItem {
  href: string;
  label: string;
  ariaLabel?: string;
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  isActive?: boolean;
  onClick?: () => void;
}

interface TabNavProps {
  items: TabLinkItem[];
  ariaLabel: string;
  layout?: TabLayout;
  className?: string;
  navRef?: Ref<HTMLElement>;
}

function navClass(layout: TabLayout, className?: string): string {
  return [
    layout === "bar"
      ? "flex items-center gap-6 overflow-x-auto border-b border-line"
      : "flex flex-col gap-0.5",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");
}

function tabClass(layout: TabLayout, isActive: boolean): string {
  const base =
    "inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong";

  // Underline tabs: the active rail sits on the shared bottom border.
  if (layout === "bar") {
    return [
      base,
      "-mb-px shrink-0 border-b-2 px-1 py-3",
      isActive
        ? "border-accent text-foreground"
        : "border-transparent text-foreground/55 hover:border-line-strong hover:text-foreground",
    ].join(" ");
  }

  return [
    base,
    "rounded-md px-3 py-2",
    isActive
      ? "bg-surface-muted text-foreground"
      : "text-foreground/60 hover:bg-surface-muted hover:text-foreground",
  ].join(" ");
}

/**
 * Shared tab navigation for horizontal tab bars and stacked tab lists.
 */
export function TabNav({ items, ariaLabel, layout = "bar", className, navRef }: TabNavProps) {
  return (
    <nav aria-label={ariaLabel} className={navClass(layout, className)} ref={navRef}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            aria-current={item.isActive ? "page" : undefined}
            aria-label={item.ariaLabel}
            className={tabClass(layout, Boolean(item.isActive))}
            href={item.href}
            key={item.href}
            onClick={item.onClick}
          >
            {Icon ? <Icon aria-hidden className="size-4" /> : null}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
