import Link from "next/link";
import { FileText, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCents } from "@/lib/format/currency";
import type { EntityDocument, LedgerTransaction } from "@/lib/domain/types";

interface EntityOverviewRecentsProps {
  entityId: string;
  currency: string;
  transactions: LedgerTransaction[];
  documents: EntityDocument[];
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function formatDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : DATE_FORMAT.format(parsed);
}

/**
 * Recent transactions and documents cards for the entity overview dashboard.
 * Both lists render EmptyStates with next-action CTAs so the dashboard never
 * dead-ends.
 */
export function EntityOverviewRecents({ entityId, currency, transactions, documents }: EntityOverviewRecentsProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Recent Transactions">
        {transactions.length === 0 ? (
          <EmptyState
            action={
              <Button asChild ariaLabel="Record your first transaction" variant="secondary">
                <Link href={`/entity/${entityId}/transactions`}>Record a transaction</Link>
              </Button>
            }
            description="Log one-off income or expenses to see them here."
            icon={<ReceiptText className="size-5" />}
            title="No transactions yet"
          />
        ) : (
          <>
            <ul className="divide-y divide-line/60 text-sm">
              {transactions.map((item) => (
                <li className="flex items-center justify-between gap-3 py-2" key={item.id}>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{item.payee || item.category}</span>
                    <span className="block text-xs text-foreground/60">
                      {formatDate(item.date)} · {item.category}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 font-medium tabular-nums ${item.type === "income" ? "text-positive" : ""}`}
                  >
                    {item.type === "income" ? "+" : "−"}
                    {formatCents(item.amountCents, currency)}
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild ariaLabel="Open transactions section" className="mt-3" variant="secondary">
              <Link href={`/entity/${entityId}/transactions`}>View all transactions</Link>
            </Button>
          </>
        )}
      </Card>

      <Card title="Recent Documents">
        {documents.length === 0 ? (
          <EmptyState
            action={
              <Button asChild ariaLabel="Upload your first document" variant="secondary">
                <Link href={`/entity/${entityId}/manage`}>Upload a document</Link>
              </Button>
            }
            description="Keep statements and receipts alongside your records."
            icon={<FileText className="size-5" />}
            title="No documents yet"
          />
        ) : (
          <>
            <ul className="divide-y divide-line/60 text-sm">
              {documents.map((document) => (
                <li className="flex items-center justify-between gap-3 py-2" key={document.id}>
                  <span className="min-w-0 truncate font-medium">{document.fileName}</span>
                  <span className="shrink-0 text-xs text-foreground/60">
                    {Math.max(1, Math.round(document.sizeBytes / 1024))} KB
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild ariaLabel="Open manage tools section" className="mt-3" variant="secondary">
              <Link href={`/entity/${entityId}/manage`}>Manage documents</Link>
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
