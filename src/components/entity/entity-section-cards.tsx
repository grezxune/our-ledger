import Link from "next/link";
import type { ComponentType } from "react";
import {
  CalendarRange,
  Landmark,
  ReceiptText,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MembershipRole } from "@/lib/domain/types";

interface EntitySectionCardsProps {
  entityId: string;
  role: MembershipRole;
}

interface SectionShortcut {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  ownerOnly?: boolean;
}

const SECTION_SHORTCUTS: SectionShortcut[] = [
  { href: "budget", label: "Budget", description: "Plan income sources and recurring expenses.", icon: Wallet },
  { href: "report", label: "Monthly Report", description: "Compare plan to actuals and close the month.", icon: CalendarRange },
  { href: "transactions", label: "Transactions", description: "Record one-off income and expenses.", icon: ReceiptText },
  { href: "accounts", label: "Accounts", description: "Manage funding, income, and card accounts.", icon: Landmark },
  { href: "members", label: "Members", description: "Invite collaborators and manage roles.", icon: Users },
  { href: "statements", label: "Statements", description: "Upload statements for AI-assisted insights.", icon: Sparkles },
  { href: "update", label: "Settings", description: "Update the entity profile and currency.", icon: Settings, ownerOnly: true },
];

/**
 * Grid of section shortcut cards for the entity manage hub, each with an
 * icon and a one-line description of what lives there.
 */
export function EntitySectionCards({ entityId, role }: EntitySectionCardsProps) {
  const shortcuts = SECTION_SHORTCUTS.filter((shortcut) => !shortcut.ownerOnly || role === "owner");

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {shortcuts.map((shortcut) => {
        const Icon = shortcut.icon;
        return (
          <Button
            asChild
            ariaLabel={`Open ${shortcut.label.toLowerCase()} section`}
            className="group flex items-start gap-3 rounded-lg border border-line bg-surface p-4 text-left transition hover:border-accent/60 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            key={shortcut.href}
            unstyled
          >
            <Link href={`/entity/${entityId}/${shortcut.href}`}>
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent transition group-hover:bg-accent/20"
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{shortcut.label}</span>
                <span className="mt-0.5 block text-sm text-foreground/65">{shortcut.description}</span>
              </span>
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
