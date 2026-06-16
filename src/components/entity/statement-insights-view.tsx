"use client";

import { useMemo } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, ReceiptText, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buildStatementInsights, type CategoryInsight, type SpendStatus } from "@/lib/statements/insights";
import type { StatementInsightsData } from "@/lib/domain/types";

interface StatementInsightsViewProps {
  data: StatementInsightsData;
  currency: string;
}

function formatCurrency(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
}

const STATUS_STYLES: Record<SpendStatus, { label: string; chip: string }> = {
  over: { label: "Over budget", chip: "bg-red-500/15 text-red-700 dark:text-red-300" },
  watch: { label: "Near limit", chip: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  under: { label: "On track", chip: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  unplanned: { label: "Unplanned", chip: "bg-foreground/10 text-foreground/70" },
};

function CategoryRow({ insight, currency }: { insight: CategoryInsight; currency: string }) {
  const style = STATUS_STYLES[insight.status];
  const overBy = insight.varianceCents > 0 ? insight.varianceCents : 0;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-line/60 py-2 last:border-0">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{insight.category}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${style.chip}`}>{style.label}</span>
        </div>
        <p className="text-xs text-foreground/65">
          {formatCurrency(insight.actualCents, currency)} spent
          {insight.plannedCents > 0 ? ` of ${formatCurrency(insight.plannedCents, currency)} planned` : " · no plan"}
        </p>
      </div>
      <div className="text-right text-sm">
        {overBy > 0 ? (
          <span className="font-semibold text-red-600 dark:text-red-400">+{formatCurrency(overBy, currency)}</span>
        ) : insight.plannedCents > 0 ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            {formatCurrency(Math.abs(insight.varianceCents), currency)} left
          </span>
        ) : (
          <span className="text-foreground/55">—</span>
        )}
      </div>
    </div>
  );
}

/**
 * Renders AI statement insights: summary, overspending, category breakdown, merchants, and line items.
 */
export function StatementInsightsView({ data, currency }: StatementInsightsViewProps) {
  const insights = useMemo(
    () => buildStatementInsights(data.transactions, data.plannedByCategory),
    [data.plannedByCategory, data.transactions],
  );

  return (
    <div className="grid gap-4">
      <Card title="Spending Summary">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Total Spend</p>
            <p className="mt-1 text-base font-semibold">{formatCurrency(insights.totalSpendCents, currency)}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Payments / Credits</p>
            <p className="mt-1 text-base font-semibold">{formatCurrency(insights.totalIncomeCents, currency)}</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="text-xs uppercase tracking-[0.08em] text-foreground/70">Planned (monthly)</p>
            <p className="mt-1 text-base font-semibold">{formatCurrency(insights.totalPlannedCents, currency)}</p>
          </div>
        </div>
        {data.import.summary ? (
          <div className="mt-4 flex gap-2 rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm text-foreground/80">
            <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            <p>{data.import.summary}</p>
          </div>
        ) : null}
      </Card>

      {insights.overspentCategories.length > 0 ? (
        <Card title="Where You're Overspending">
          <ul className="grid gap-2 sm:grid-cols-2">
            {insights.overspentCategories.map((insight) => (
              <li
                className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/5 p-3"
                key={insight.category}
              >
                <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-red-500" />
                <div>
                  <p className="font-medium">{insight.category}</p>
                  <p className="text-xs text-foreground/70">
                    {formatCurrency(insight.varianceCents, currency)} over the{" "}
                    {formatCurrency(insight.plannedCents, currency)} plan
                    {insight.ratio > 0 ? ` (${Math.round(insight.ratio * 100)}% of budget)` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Card title="Budget Check">
          <p className="text-sm text-foreground/75">
            No categories exceeded their planned monthly amounts on this statement.
          </p>
        </Card>
      )}

      <Card title="Spend by Category">
        {insights.categories.length === 0 ? (
          <p className="text-sm text-foreground/70">No spending categories found.</p>
        ) : (
          <div>
            {insights.categories.map((insight) => (
              <CategoryRow currency={currency} insight={insight} key={insight.category} />
            ))}
          </div>
        )}
      </Card>

      {insights.topMerchants.length > 0 ? (
        <Card title="Top Merchants">
          <ul className="grid gap-2">
            {insights.topMerchants.map((merchant) => (
              <li className="flex items-center justify-between text-sm" key={merchant.merchant}>
                <span className="truncate text-foreground/85">{merchant.merchant}</span>
                <span className="font-medium">
                  {formatCurrency(merchant.amountCents, currency)}
                  <span className="ml-2 text-xs text-foreground/55">×{merchant.count}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card title={`Transactions (${data.transactions.length})`}>
        <div className="max-h-[28rem] overflow-y-auto">
          {data.transactions.map((transaction) => (
            <div
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-line/60 py-2 text-sm last:border-0"
              key={transaction.id}
            >
              {transaction.direction === "credit" ? (
                <ArrowDownRight aria-hidden className="size-4 text-emerald-500" />
              ) : (
                <ArrowUpRight aria-hidden className="size-4 text-foreground/45" />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{transaction.merchant || transaction.description}</p>
                <p className="text-xs text-foreground/60">
                  {transaction.date} · {transaction.category}
                </p>
              </div>
              <span
                className={
                  transaction.direction === "credit"
                    ? "font-medium text-emerald-600 dark:text-emerald-400"
                    : "font-medium"
                }
              >
                {transaction.direction === "credit" ? "+" : ""}
                {formatCurrency(transaction.amountCents, currency)}
              </span>
            </div>
          ))}
          {data.transactions.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-foreground/70">
              <ReceiptText aria-hidden className="size-4" />
              No transactions in this import.
            </p>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
