"use client";

import { BudgetPlanView } from "@/components/entity/budget-plan-view";
import { MonthlyReportView } from "@/components/entity/monthly-report-view";
import { useBudgetPlanActions } from "@/components/entity/use-budget-plan-actions";
import { useBudgetWorkspace } from "@/components/entity/use-budget-workspace";
import { useEntityCatalogActions } from "@/components/entity/use-entity-catalog-actions";
import { useMonthlyActualsActions } from "@/components/entity/use-monthly-actuals-actions";

interface EntityBudgetLiveProps {
  entityId: string;
  entityName: string;
  currency: string;
  mode?: "plan" | "report";
}

/**
 * Thin controller for the budget plan and monthly report screens: wires the
 * shared Convex workspace and action hooks into the mode-specific view.
 */
export function EntityBudgetLive({ entityId, entityName, currency, mode = "plan" }: EntityBudgetLiveProps) {
  const workspace = useBudgetWorkspace(entityId);
  const planActions = useBudgetPlanActions({ workspace, entityName });
  const actualsActions = useMonthlyActualsActions(workspace);
  const catalogActions = useEntityCatalogActions(workspace);

  if (mode === "report") {
    return (
      <MonthlyReportView
        accounts={workspace.accounts}
        currency={currency}
        entityId={entityId}
        hasActiveBudget={Boolean(workspace.activeBudget)}
        isLoading={workspace.isBudgetsLoading}
        month={workspace.snapshotMonth}
        setSnapshotMonthAction={workspace.setSnapshotMonthAction}
        snapshot={workspace.monthlySnapshot}
        {...actualsActions}
      />
    );
  }

  return (
    <BudgetPlanView
      accounts={workspace.accounts}
      activeBudget={workspace.activeBudget}
      addIncomeSourceAction={planActions.addIncomeSourceAction}
      addRecurringExpenseAction={planActions.addRecurringExpenseAction}
      createAccountAction={catalogActions.createAccountAction}
      createExpenseCategoryAction={catalogActions.createExpenseCategoryAction}
      createInstitutionAction={catalogActions.createInstitutionAction}
      currency={currency}
      expenseCategories={workspace.expenseCategories}
      institutions={workspace.institutions}
      isLoading={workspace.isBudgetsLoading}
      removeIncomeSourceAction={planActions.removeIncomeSourceAction}
      removeRecurringExpenseAction={planActions.removeRecurringExpenseAction}
      startPlanningAction={planActions.startPlanningAction}
      updateIncomeSourceAction={planActions.updateIncomeSourceAction}
      updateRecurringExpenseAction={planActions.updateRecurringExpenseAction}
    />
  );
}
