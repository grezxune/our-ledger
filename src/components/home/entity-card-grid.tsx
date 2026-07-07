"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Briefcase, FolderPlus, House, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import type { Entity, Membership } from "@/lib/domain/types";

export interface EntityMembershipEntry {
  entity: Entity;
  membership: Membership;
}

interface EntityCardGridProps {
  entries: EntityMembershipEntry[];
  isLoading: boolean;
}

/**
 * Workspace card grid for the authenticated home dashboard. Each card
 * surfaces entity identity (type, role, currency) with a primary open
 * action and quick links into the report and budget flows.
 */
export function EntityCardGrid({ entries, isLoading }: EntityCardGridProps) {
  if (isLoading) {
    return (
      <div aria-busy className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((placeholder) => (
          <div className="h-44 animate-pulse rounded-2xl border border-line/60 bg-surface-muted/50" key={placeholder} />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        action={
          <Button asChild ariaLabel="Create your first entity">
            <Link href="/entity/create">
              <FolderPlus aria-hidden className="size-4" />
              Create Entity
            </Link>
          </Button>
        }
        description="A workspace keeps budgets, accounts, and members organized around one shared ledger."
        icon={<FolderPlus className="size-5" />}
        title="Create your first household or business"
      />
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {entries.map(({ entity, membership }) => {
        const TypeIcon = entity.type === "business" ? Briefcase : House;
        return (
          <li
            className="flex flex-col gap-4 rounded-2xl border border-line/80 bg-surface/90 p-5 shadow-sm transition hover:border-accent/50"
            key={entity.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl leading-tight">{entity.name}</p>
                <p className="mt-1 text-xs text-foreground/65">Ledger currency · {entity.currency}</p>
              </div>
              <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                <TypeIcon className="size-4" />
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <StatusPill tone="neutral">{entity.type === "business" ? "Business" : "Household"}</StatusPill>
              <StatusPill tone={membership.role === "owner" ? "accent" : "neutral"}>
                {membership.role === "owner" ? "Owner" : "Member"}
              </StatusPill>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line/60 pt-4">
              <Button asChild ariaLabel={`Open ${entity.name}`} className="rounded-lg px-3 py-1.5">
                <Link href={`/entity/${entity.id}`}>
                  Open
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                ariaLabel={`Open ${entity.name} monthly report`}
                className="rounded-lg px-3 py-1.5"
                variant="secondary"
              >
                <Link href={`/entity/${entity.id}/report`}>
                  <BarChart3 aria-hidden className="size-4" />
                  Report
                </Link>
              </Button>
              <Button
                asChild
                ariaLabel={`Open ${entity.name} budget`}
                className="rounded-lg px-3 py-1.5"
                variant="secondary"
              >
                <Link href={`/entity/${entity.id}/budget`}>
                  <Wallet aria-hidden className="size-4" />
                  Budget
                </Link>
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
