"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { CirclePlus, Landmark, Trash2 } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AccountFormModal } from "@/components/entity/account-form-modal";
import { EntityAccountsTable } from "@/components/entity/entity-accounts-table";
import { EntityShell } from "@/components/entity/entity-shell";
import { EntityShellFallback } from "@/components/entity/entity-shell-fallback";
import { useEntityInstitutions } from "@/components/entity/use-entity-institutions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { useToastSignal } from "@/hooks/use-toast-signal";
import type { AccountPurpose, EntityAccount } from "@/lib/domain/types";

interface EntityAccountsLiveProps {
  session: Session;
  entityId: string;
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
 * Live entity account management view: dense account table with add/edit
 * modals and confirmed removal.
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
  const accounts = useMemo(() => (accountsQuery || []) as EntityAccount[], [accountsQuery]);
  const createAccount = useMutation(api.accounts.mutations.create);
  const updateAccount = useMutation(api.accounts.mutations.update);
  const removeAccount = useMutation(api.accounts.mutations.remove);
  const { institutions, rememberInstitution, createInstitutionAction } = useEntityInstitutions(
    resolvedEntityId,
    userId,
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<EntityAccount | null>(null);
  const [pendingDeleteAccount, setPendingDeleteAccount] = useState<EntityAccount | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  function requireUserId() {
    if (!userId) {
      throw new Error("Authentication required.");
    }
    return userId;
  }

  if (isLoading || !entity || !membership) {
    return (
      <EntityShellFallback
        entityId={entityId}
        message="Loading account workspace..."
        session={session}
        title="Accounts"
      />
    );
  }

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <Card title="Accounts">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-2xl text-sm text-foreground/75">
            The accounts this entity uses for planning, monthly balances, and credit card reconciliation.
          </p>
          <Button ariaLabel="Add account" onClick={() => setIsCreateOpen(true)} startIcon={<CirclePlus className="size-4" />} type="button">
            Add Account
          </Button>
        </div>
        {pageError ? (
          <p className="mt-4 rounded-xl bg-critical-soft px-3 py-2 text-sm text-critical" role="alert">
            {pageError}
          </p>
        ) : null}
        <div className="mt-4">
          {accounts.length === 0 ? (
            <EmptyState
              action={
                <Button ariaLabel="Add your first account" onClick={() => setIsCreateOpen(true)} type="button">
                  Add your first account
                </Button>
              }
              description="Add an account to start assigning budget activity and monthly balances."
              icon={<Landmark className="size-5" />}
              title="No accounts yet"
            />
          ) : (
            <EntityAccountsTable
              accounts={accounts}
              onDelete={(account) => {
                setPageError(null);
                setPendingDeleteAccount(account);
              }}
              onEdit={(account) => {
                setPageError(null);
                setEditingAccount(account);
              }}
            />
          )}
        </div>
        <p className="mt-4 text-xs text-foreground/60">
          Accounts referenced by budget rows can&apos;t be removed until those entries are reassigned or deleted.
        </p>
      </Card>

      <AccountFormModal
        createInstitutionAction={createInstitutionAction}
        entityCurrency={entity.currency}
        initialValues={editingAccount || undefined}
        institutions={institutions}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingAccount(null);
        }}
        onInstitutionCreated={rememberInstitution}
        open={isCreateOpen || Boolean(editingAccount)}
        submitAction={async (formData) => {
          setPageError(null);
          if (editingAccount) {
            await updateAccount({ userId: requireUserId(), accountId: editingAccount.id as Id<"entityAccounts">, input: getAccountInput(formData) });
            setEditingAccount(null);
            showToast("account-updated");
            return;
          }
          await createAccount({ userId: requireUserId(), entityId: resolvedEntityId, input: getAccountInput(formData) });
          showToast("account-created");
        }}
        submitLabel={editingAccount ? "Save Changes" : "Save Account"}
        title={editingAccount ? "Edit Account" : "Add Account"}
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
