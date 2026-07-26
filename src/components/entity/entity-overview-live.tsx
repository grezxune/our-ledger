"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "convex/react";
import { CalendarRange, PiggyBank, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { EntityOverviewRecents } from "@/components/entity/entity-overview-recents";
import { EntityShell } from "@/components/entity/entity-shell";
import { EntityShellFallback } from "@/components/entity/entity-shell-fallback";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { formatCents } from "@/lib/format/currency";
import type { EntityBudget, EntityDocument, LedgerTransaction } from "@/lib/domain/types";

interface EntityOverviewLiveProps {
  session: Session;
  entityId: string;
}

function remainingDelta(remainingCents: number): { text: string; tone: "positive" | "critical" | "neutral" } {
  if (remainingCents > 0) return { text: "Surplus planned", tone: "positive" };
  if (remainingCents < 0) return { text: "Shortfall planned", tone: "critical" };
  return { text: "Break even", tone: "neutral" };
}

/**
 * Entity overview dashboard: budget summary StatCards, primary report/budget
 * CTAs, and recent transaction/document activity.
 */
export function EntityOverviewLive({ session, entityId }: EntityOverviewLiveProps) {
  const { entity, isLoading, membership, userId } = useEntityAccess(entityId);
  const resolvedEntityId = entityId as Id<"entities">;
  const queryArgs = useMemo(
    () => (userId ? { userId, entityId: resolvedEntityId } : "skip"),
    [resolvedEntityId, userId],
  );

  const allTransactions = (useQuery(api.ledger.queries.listByEntity, queryArgs) || []) as LedgerTransaction[];
  const allDocuments = (useQuery(api.documents.queries.listByEntity, queryArgs) || []) as EntityDocument[];
  const budgets = (useQuery(api.budgets.queries.listByEntity, queryArgs) || []) as EntityBudget[];

  if (isLoading || !entity || !membership) {
    return (
      <EntityShellFallback
        entityId={entityId}
        message="Loading overview..."
        session={session}
        title="Overview"
      />
    );
  }

  const transactions = allTransactions.slice(0, 6);
  const documents = allDocuments.slice(0, 6);
  const activeBudget = budgets.find((budget) => budget.status === "active") || budgets[0] || null;
  const hasBudgetLines = Boolean(
    activeBudget && activeBudget.incomeSources.length + activeBudget.recurringExpenses.length > 0,
  );

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <section aria-label="Budget summary" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">This Month at a Glance</h2>
          <div className="flex flex-wrap gap-2">
            <Button asChild ariaLabel="Open monthly report section">
              <Link href={`/entity/${entityId}/report`}>
                <CalendarRange aria-hidden className="size-4" />
                Monthly report
              </Link>
            </Button>
            <Button asChild ariaLabel="Open budget section" variant="secondary">
              <Link href={`/entity/${entityId}/budget`}>
                <Wallet aria-hidden className="size-4" />
                Budget
              </Link>
            </Button>
          </div>
        </div>

        {activeBudget && hasBudgetLines ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              hint="per month"
              icon={<TrendingUp className="size-4" />}
              label="Expected Income"
              value={formatCents(activeBudget.summary.projectedIncomeCents, entity.currency)}
            />
            <StatCard
              hint="per month"
              icon={<TrendingDown className="size-4" />}
              label="Expected Expenses"
              value={formatCents(activeBudget.summary.projectedExpenseCents, entity.currency)}
            />
            <StatCard
              delta={remainingDelta(activeBudget.summary.expectedRemainingCents)}
              icon={<PiggyBank className="size-4" />}
              label="Expected Remaining"
              value={formatCents(activeBudget.summary.expectedRemainingCents, entity.currency)}
            />
          </div>
        ) : (
          <EmptyState
            action={
              <Button asChild ariaLabel="Set up your budget">
                <Link href={`/entity/${entityId}/budget`}>
                  <Wallet aria-hidden className="size-4" />
                  Set up your budget
                </Link>
              </Button>
            }
            description="Add income sources and recurring expenses to see expected income, expenses, and remaining funds here."
            icon={<Wallet className="size-5" />}
            title="Plan your first budget"
          />
        )}
      </section>

      <EntityOverviewRecents
        currency={entity.currency}
        documents={documents}
        entityId={entityId}
        transactions={transactions}
      />
    </EntityShell>
  );
}
