"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CheckCircle2, FileText, Trash2 } from "lucide-react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { StatementInsightsView } from "@/components/entity/statement-insights-view";
import { StatementUpload } from "@/components/entity/statement-upload";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { useAuthUser } from "@/hooks/use-auth-user";
import { getCurrentMonthKey } from "@/lib/budget/monthly";
import type { StatementImportSummary, StatementInsightsData } from "@/lib/domain/types";

interface EntityStatementsLiveProps {
  entityId: string;
  currency: string;
}

function formatCurrency(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
}

/**
 * Live AI statement workspace: upload, analyze, review insights, and optionally post to the ledger.
 */
export function EntityStatementsLive({ entityId, currency }: EntityStatementsLiveProps) {
  const { authArgs, userId } = useAuthUser();
  const resolvedEntityId = entityId as Id<"entities">;
  const importsQuery = useQuery(api.statements.queries.listImports, authArgs({ entityId: resolvedEntityId }));
  const imports = useMemo(() => (importsQuery || []) as StatementImportSummary[], [importsQuery]);

  const [requestedId, setRequestedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StatementImportSummary | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Derive the active import so we never set state from an effect: fall back to
  // the newest import whenever the requested one is missing (e.g. after deletion).
  const selectedId = useMemo(() => {
    if (requestedId && imports.some((item) => item.id === requestedId)) {
      return requestedId;
    }
    return imports[0]?.id ?? null;
  }, [imports, requestedId]);

  const insightsQuery = useQuery(
    api.statements.queries.getImportInsights,
    selectedId && userId ? { userId, importId: selectedId as Id<"statementImports"> } : "skip",
  );
  const insights = insightsQuery as StatementInsightsData | undefined;

  const removeImport = useMutation(api.statements.mutations.removeImport);
  const importToLedger = useMutation(api.statements.mutations.importToLedger);

  async function handleImportToLedger() {
    if (!selectedId || !userId) return;
    setNotice(null);
    try {
      const result = await importToLedger({ userId, importId: selectedId as Id<"statementImports"> });
      setNotice(`Posted ${result.postedCount} transaction(s) to the ledger.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to import to ledger.");
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete || !userId) return;
    await removeImport({ userId, importId: pendingDelete.id as Id<"statementImports"> });
    if (requestedId === pendingDelete.id) setRequestedId(null);
    setPendingDelete(null);
    setNotice("Statement import removed.");
  }

  return (
    <div className="grid gap-4">
      <StatementUpload
        defaultMonth={getCurrentMonthKey()}
        entityId={entityId}
        onAnalyzedAction={(importId) => {
          setRequestedId(importId);
          setNotice("Statement analyzed. Review the insights below.");
        }}
      />

      {notice ? (
        <p className="rounded-xl border border-accent/30 bg-accent/5 px-3 py-2 text-sm text-foreground/80">{notice}</p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card title="Imports">
          {imports.length === 0 ? (
            <p className="text-sm text-foreground/70">No statements analyzed yet. Upload one above to begin.</p>
          ) : (
            <ul className="grid gap-2">
              {imports.map((item) => (
                <li key={item.id}>
                  <button
                    className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                      item.id === selectedId
                        ? "border-accent bg-accent/10"
                        : "border-line bg-surface hover:border-accent/50"
                    }`}
                    onClick={() => setRequestedId(item.id)}
                    type="button"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <FileText aria-hidden className="size-4 shrink-0 text-foreground/60" />
                      <span className="truncate">{item.fileName}</span>
                    </span>
                    <span className="mt-1 block text-xs text-foreground/60">
                      {item.month} · {formatCurrency(item.totalSpendCents, currency)} · {item.transactionCount} txns
                    </span>
                    {item.ledgerImportedAt ? (
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 aria-hidden className="size-3" /> In ledger
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="grid gap-4">
          {insights ? (
            <>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  disabled={Boolean(insights.import.ledgerImportedAt)}
                  onClick={handleImportToLedger}
                  type="button"
                  variant="secondary"
                >
                  {insights.import.ledgerImportedAt ? "Imported to ledger" : "Import to ledger"}
                </Button>
                <Button
                  onClick={() => setPendingDelete(insights.import)}
                  startIcon={<Trash2 aria-hidden className="size-4" />}
                  type="button"
                  variant="danger"
                >
                  Delete
                </Button>
              </div>
              <StatementInsightsView currency={currency} data={insights} />
            </>
          ) : selectedId ? (
            <Card title="Statement Insights">
              <p className="text-sm text-foreground/70">Loading insights…</p>
            </Card>
          ) : (
            <Card title="Statement Insights">
              <p className="text-sm text-foreground/70">Select or upload a statement to see categorized insights.</p>
            </Card>
          )}
        </div>
      </div>

      <ConfirmationModal
        confirmFormAction={handleConfirmDelete}
        confirmIcon={<Trash2 aria-hidden className="size-4" />}
        confirmLabel="Delete import"
        description={`Remove "${pendingDelete?.fileName ?? ""}" and its classified transactions? This cannot be undone.`}
        onClose={() => setPendingDelete(null)}
        open={Boolean(pendingDelete)}
        title="Delete statement import"
      />
    </div>
  );
}
