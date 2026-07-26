"use client";

import { useId, useMemo, useState } from "react";
import { Banknote, CirclePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CurrencyInputField, InputField, SelectField } from "@/components/ui/field";
import { PlannedIncomeSourceModals } from "@/components/entity/planned-income-source-modals";
import { PlannedIncomeSourcesMobile } from "@/components/entity/planned-income-sources-mobile";
import {
  formatIncomeCurrency,
  toCadenceLabel,
  toMonthlyCents,
} from "@/components/entity/planned-income-source-format";
import {
  INLINE_INPUT_CLASS,
  INLINE_SELECT_CLASS,
  PlanningTableHead,
  PlanningTotalRow,
  RowActionsMenu,
} from "@/components/entity/planning-table";
import { BUDGET_PERIOD_OPTIONS } from "@/lib/domain/options";
import type { BudgetIncomeSource } from "@/lib/domain/types";

interface PlannedIncomeSourcesProps {
  incomeSources: BudgetIncomeSource[];
  currency: string;
  addIncomeSourceAction: (formData: FormData) => Promise<void>;
  updateIncomeSourceAction: (incomeSourceId: string, formData: FormData) => Promise<void>;
  removeIncomeSourceAction: (incomeSourceId: string) => Promise<void>;
}

/**
 * Entity-level income sources planning table: dense rows with monthly-normalized
 * amounts, an inline under-table entry row, and modal edit / confirmed delete.
 */
export function PlannedIncomeSources({
  incomeSources,
  currency,
  addIncomeSourceAction,
  updateIncomeSourceAction,
  removeIncomeSourceAction,
}: PlannedIncomeSourcesProps) {
  const [editingIncomeSourceId, setEditingIncomeSourceId] = useState<string | null>(null);
  const [pendingDeleteIncomeSource, setPendingDeleteIncomeSource] = useState<BudgetIncomeSource | null>(null);
  const desktopNameInputId = useId();
  const mobileNameInputId = useId();

  const editingIncomeSource = useMemo(
    () => incomeSources.find((item) => item.id === editingIncomeSourceId) || null,
    [incomeSources, editingIncomeSourceId],
  );
  const totalMonthlyIncomeCents = useMemo(
    () => incomeSources.reduce((sum, item) => sum + toMonthlyCents(item.amountCents, item.cadence), 0),
    [incomeSources],
  );

  function focusAddRow() {
    const desktop = document.getElementById(desktopNameInputId);
    const target = desktop && desktop.getClientRects().length > 0 ? desktop : document.getElementById(mobileNameInputId);
    (target as HTMLInputElement | null)?.focus();
  }

  async function handleUpdateIncomeSource(formData: FormData) {
    if (!editingIncomeSource) {
      throw new Error("Income source not found.");
    }
    await updateIncomeSourceAction(editingIncomeSource.id, formData);
    setEditingIncomeSourceId(null);
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold tracking-tight">Income sources</h3>
        <p className="text-sm text-foreground/75">
          {incomeSources.length} {incomeSources.length === 1 ? "source" : "sources"}
        </p>
      </div>
      <p className="mt-1 text-sm text-foreground/75">
        Money you expect to come in — jobs, rent, side income. Amounts are normalized to a monthly figure.
      </p>

      {incomeSources.length === 0 ? (
        <EmptyState
          action={
            <Button ariaLabel="Add your first income source" onClick={focusAddRow} startIcon={<CirclePlus className="size-4" />} type="button">
              Add your first income source
            </Button>
          }
          className="mt-3"
          description="Start with your paychecks, then add rent, benefits, or side income."
          icon={<Banknote className="size-5" />}
          title="No income sources yet"
        />
      ) : null}

      <PlannedIncomeSourcesMobile
        addIncomeSourceAction={addIncomeSourceAction}
        currency={currency}
        incomeSources={incomeSources}
        nameInputId={mobileNameInputId}
        onDelete={setPendingDeleteIncomeSource}
        onEdit={setEditingIncomeSourceId}
      />

      <form action={addIncomeSourceAction} className="hidden" id="add-income-source-form" />

      <div className="mt-3 hidden md:block">
        <table className="w-full table-fixed text-sm">
          <PlanningTableHead
            columns={[
              { label: "Source", widthClass: "w-[32%]" },
              { label: "Amount", widthClass: "w-[18%]" },
              { label: "Cadence", widthClass: "w-[16%]" },
              { label: "Monthly", widthClass: "w-[20%]" },
              { label: "Row actions", widthClass: "w-10", align: "right", srOnly: true },
            ]}
          />
          <tbody>
            {incomeSources.map((item) => (
              <tr className="align-top" key={item.id}>
                <td className="py-2 pr-2">
                  <div className="break-words font-medium">{item.name}</div>
                  {item.notes ? <p className="mt-0.5 break-words text-xs text-foreground/70">{item.notes}</p> : null}
                </td>
                <td className="py-2 pr-2 tabular-nums">{formatIncomeCurrency(item.amountCents, currency)}</td>
                <td className="py-2 pr-2">{toCadenceLabel(item.cadence)}</td>
                <td className="py-2 pr-2 tabular-nums">
                  {formatIncomeCurrency(toMonthlyCents(item.amountCents, item.cadence), currency)}
                </td>
                <td className="w-10 py-2 pr-0">
                  <RowActionsMenu
                    name={item.name}
                    onDelete={() => setPendingDeleteIncomeSource(item)}
                    onEdit={() => setEditingIncomeSourceId(item.id)}
                  />
                </td>
              </tr>
            ))}
            {incomeSources.length > 0 ? (
              <PlanningTotalRow
                label="Expected monthly income"
                labelSpan={3}
                value={formatIncomeCurrency(totalMonthlyIncomeCents, currency)}
              />
            ) : null}
            <tr className="border-t border-line align-top">
              <td className="px-1 py-1.5">
                <InputField autoComplete="off" className={INLINE_INPUT_CLASS} cornerStyle="none" form="add-income-source-form" id={desktopNameInputId} label="Income source name" labelHidden name="name" placeholder="Source name" required />
              </td>
              <td className="px-1 py-1.5">
                <CurrencyInputField className={INLINE_INPUT_CLASS} cornerStyle="none" form="add-income-source-form" label="Income amount" labelHidden min="0.01" name="amount" placeholder="0.00" required step="0.01" />
              </td>
              <td className="px-1 py-1.5">
                <SelectField className={INLINE_SELECT_CLASS} cornerStyle="none" defaultValue="monthly" form="add-income-source-form" label="Income cadence" labelHidden name="cadence" options={[...BUDGET_PERIOD_OPTIONS]} />
              </td>
              <td className="px-1 py-1.5" />
              <td className="w-10 px-1 py-1.5 pr-0">
                <div className="flex justify-end">
                  <Button ariaLabel="Add income source" form="add-income-source-form" iconOnly startIcon={<CirclePlus className="size-4" />} type="submit">
                    <span className="sr-only">Add income source</span>
                  </Button>
                </div>
              </td>
            </tr>
            <tr className="border-b border-line">
              <td className="px-1 pb-1.5" colSpan={5}>
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <InputField autoComplete="off" className={`${INLINE_INPUT_CLASS} text-xs`} cornerStyle="none" form="add-income-source-form" label="Income source notes" labelHidden name="notes" placeholder="Notes (optional)" />
                  <p className="text-right text-xs text-foreground/75">Use the plus icon to save a new source.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PlannedIncomeSourceModals
        editingIncomeSource={editingIncomeSource}
        onCloseDelete={() => setPendingDeleteIncomeSource(null)}
        onCloseEdit={() => setEditingIncomeSourceId(null)}
        onSubmitEdit={handleUpdateIncomeSource}
        pendingDeleteIncomeSource={pendingDeleteIncomeSource}
        removeIncomeSourceAction={removeIncomeSourceAction}
      />
    </section>
  );
}
