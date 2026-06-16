"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CirclePlus, Landmark, Pencil, Trash2 } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  AccountFormModal,
  type AccountFormInstitutionOption,
} from "@/components/entity/account-form-modal";
import { EntityShell } from "@/components/entity/entity-shell";
import { ActionMenu } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { useToastSignal } from "@/hooks/use-toast-signal";
import type { AccountPurpose, EntityAccount } from "@/lib/domain/types";

interface EntityAccountsLiveProps {
  session: Session;
  entityId: string;
}

const ACCOUNT_PURPOSE_LABELS: Record<AccountPurpose, string> = {
  income: "Income account",
  expense_funding: "Expense funding",
  credit_card: "Credit card",
  payoff_reserve: "Payoff reserve",
  other: "Other",
};

function formatAccountPurpose(purpose: AccountPurpose) {
  return ACCOUNT_PURPOSE_LABELS[purpose];
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(value),
  );
}

function getAccountInput(formData: FormData) {
  return {
    name: String(formData.get("name") || "").trim(),
    currency: String(formData.get("currency") || "").trim().toUpperCase(),
    purpose: (formData.get("purpose") as AccountPurpose) || "other",
    institutionId: String(formData.get("institutionId") || "").trim(),
  };
}

/**
 * Live entity account management view for creating, editing, and removing accounts.
 */
export function EntityAccountsLive({ session, entityId }: EntityAccountsLiveProps) {
  const { entity, isLoading, membership, userId } = useEntityAccess(entityId);
  const showToast = useToastSignal();
  const resolvedEntityId = entityId as Id<"entities">;
  const queryArgs = useMemo(
    () => (userId ? { userId, entityId: resolvedEntityId } : "skip"),
    [resolvedEntityId, userId],
  );
  const accountsQuery = useQuery(api.accounts.queries.listByEntity, queryArgs);
  const institutionsQuery = useQuery(api.institutions.queries.listByEntity, queryArgs);
  const accounts = useMemo(() => (accountsQuery || []) as EntityAccount[], [accountsQuery]);
  const queriedInstitutions = useMemo(
    () => (institutionsQuery || []) as AccountFormInstitutionOption[],
    [institutionsQuery],
  );
  const createAccount = useMutation(api.accounts.mutations.create);
  const updateAccount = useMutation(api.accounts.mutations.update);
  const removeAccount = useMutation(api.accounts.mutations.remove);
  const createInstitution = useMutation(api.institutions.mutations.create);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<EntityAccount | null>(null);
  const [pendingDeleteAccount, setPendingDeleteAccount] = useState<EntityAccount | null>(null);
  const [addedInstitutions, setAddedInstitutions] = useState<AccountFormInstitutionOption[]>([]);
  const [pageError, setPageError] = useState<string | null>(null);
  const institutions = useMemo(() => {
    const institutionMap = new Map<string, AccountFormInstitutionOption>();
    [...queriedInstitutions, ...addedInstitutions].forEach((institution) => {
      institutionMap.set(institution.id, institution);
    });
    return [...institutionMap.values()].sort((left, right) => left.name.localeCompare(right.name));
  }, [addedInstitutions, queriedInstitutions]);
  const reportingAccountCount = accounts.filter((account) => account.purpose !== "other").length;
  const creditCardCount = accounts.filter((account) => account.purpose === "credit_card").length;
  const fundingAccountCount = accounts.filter((account) =>
    account.purpose === "expense_funding" || account.purpose === "payoff_reserve",
  ).length;
  const institutionCount = new Set(accounts.map((account) => account.institutionName).filter(Boolean)).size;

  function requireUserId() {
    if (!userId) {
      throw new Error("Authentication required.");
    }
    return userId;
  }

  async function handleCreateInstitution(formData: FormData) {
    const name = String(formData.get("name") || "").trim();
    const institutionId = await createInstitution({
      userId: requireUserId(),
      entityId: resolvedEntityId,
      input: { name },
    });
    const createdInstitution = { id: String(institutionId), name };
    setAddedInstitutions((current) =>
      current.some((institution) => institution.id === createdInstitution.id) ? current : [...current, createdInstitution],
    );
    return createdInstitution;
  }

  if (isLoading || !entity || !membership) {
    return (
      <EntityShell
        entity={{
          id: entityId,
          type: "household",
          name: "Loading...",
          address: { formatted: "Loading...", line1: "Loading...", countryCode: "US" },
          currency: "USD",
          createdAt: "",
          updatedAt: "",
        }}
        membership={{ id: "loading", entityId, userEmail: session.user?.email || "", role: "user", createdAt: "" }}
        session={session}
      >
        <Card title="Accounts">
          <p className="text-sm text-foreground/75">Loading account workspace...</p>
        </Card>
      </EntityShell>
    );
  }

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <Card title="Accounts">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="max-w-2xl text-sm text-foreground/75">
              Manage the accounts this entity uses for planning, monthly balances, and credit card reconciliation.
            </p>
            <Button ariaLabel="Add account" onClick={() => setIsCreateOpen(true)} startIcon={<CirclePlus className="size-4" />} type="button">
              Add Account
            </Button>
          </div>
          {pageError ? <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{pageError}</p> : null}
          <div className="mt-4 grid gap-3">
            {accounts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center">
                <p className="font-medium text-foreground">No accounts yet.</p>
                <p className="mt-2 text-sm text-foreground/70">Add the first account to start assigning budget activity and monthly balances.</p>
              </div>
            ) : (
              accounts.map((account) => (
                <article className="rounded-2xl border border-line/80 bg-surface-muted/30 px-4 py-4" key={account.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-foreground">{account.name}</h3>
                        <span className="rounded-full border border-line px-2 py-0.5 text-xs text-foreground/75">{formatAccountPurpose(account.purpose)}</span>
                        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">{account.currency}</span>
                      </div>
                      <p className="text-sm text-foreground/75">{account.institutionName || "No institution assigned"}</p>
                      <p className="text-xs text-foreground/60">Updated {formatTimestamp(account.updatedAt)}</p>
                    </div>
                    <ActionMenu
                      items={[
                        {
                          id: "edit",
                          label: "Edit account",
                          icon: <Pencil className="size-4" />,
                          onSelect: () => {
                            setPageError(null);
                            setEditingAccount(account);
                          },
                        },
                        {
                          id: "remove",
                          label: "Remove account",
                          icon: <Trash2 className="size-4" />,
                          onSelect: () => {
                            setPageError(null);
                            setPendingDeleteAccount(account);
                          },
                          tone: "danger",
                        },
                      ]}
                      triggerAriaLabel={`Open actions for ${account.name}`}
                    />
                  </div>
                </article>
              ))
            )}
          </div>
        </Card>

        <Card title="Summary">
          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            {[
              { label: "Total accounts", value: String(accounts.length) },
              { label: "Reporting accounts", value: String(reportingAccountCount) },
              { label: "Credit cards", value: String(creditCardCount) },
              { label: "Funding accounts", value: String(fundingAccountCount) },
              { label: "Institutions", value: String(institutionCount) },
            ].map((item) => (
              <div className="rounded-2xl border border-line/80 bg-surface-muted/30 px-4 py-3" key={item.label}>
                <p className="text-xs uppercase tracking-[0.12em] text-foreground/60">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-line/80 bg-surface-muted/30 px-4 py-4 text-sm text-foreground/75">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Landmark className="size-4 text-accent" />
              Keep budget references stable
            </div>
            <p className="mt-2">
              Accounts in use by budget rows cannot be removed until those entries are reassigned or deleted.
            </p>
          </div>
        </Card>
      </div>

      <AccountFormModal
        createInstitutionAction={handleCreateInstitution}
        entityCurrency={entity.currency}
        institutions={institutions}
        onClose={() => setIsCreateOpen(false)}
        onInstitutionCreated={(institution) =>
          setAddedInstitutions((current) =>
            current.some((item) => item.id === institution.id) ? current : [...current, institution],
          )
        }
        open={isCreateOpen}
        submitAction={async (formData) => {
          setPageError(null);
          await createAccount({ userId: requireUserId(), entityId: resolvedEntityId, input: getAccountInput(formData) });
          showToast("account-created");
        }}
        submitLabel="Save Account"
        title="Add Account"
      />

      <AccountFormModal
        createInstitutionAction={handleCreateInstitution}
        entityCurrency={entity.currency}
        initialValues={editingAccount || undefined}
        institutions={institutions}
        onClose={() => setEditingAccount(null)}
        onInstitutionCreated={(institution) =>
          setAddedInstitutions((current) =>
            current.some((item) => item.id === institution.id) ? current : [...current, institution],
          )
        }
        open={Boolean(editingAccount)}
        submitAction={async (formData) => {
          if (!editingAccount) return;
          setPageError(null);
          await updateAccount({ userId: requireUserId(), accountId: editingAccount.id as Id<"entityAccounts">, input: getAccountInput(formData) });
          setEditingAccount(null);
          showToast("account-updated");
        }}
        submitLabel="Save Changes"
        title="Edit Account"
      />

      <ConfirmationModal
        confirmFormAction={
          pendingDeleteAccount
            ? async () => {
                try {
                  setPageError(null);
                  await removeAccount({ userId: requireUserId(), accountId: pendingDeleteAccount.id as Id<"entityAccounts"> });
                  showToast("account-removed");
                } catch (error) {
                  setPageError(error instanceof Error ? error.message : "Unable to remove account.");
                }
              }
            : undefined
        }
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Remove account"
        description={
          pendingDeleteAccount
            ? `This removes "${pendingDeleteAccount.name}" from this entity when it has no remaining budget references.`
            : "This removes this account from the entity."
        }
        onClose={() => setPendingDeleteAccount(null)}
        open={Boolean(pendingDeleteAccount)}
        title="Remove account?"
      />
    </EntityShell>
  );
}
