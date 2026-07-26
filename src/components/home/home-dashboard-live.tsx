"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { OptimisticLocalStore } from "convex/browser";
import { FolderPlus } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AuditEventList } from "@/components/audit-event-list";
import { EntityCardGrid, type EntityMembershipEntry } from "@/components/home/entity-card-grid";
import { PendingInvitationsBanner, type PendingInviteAction } from "@/components/home/pending-invitations-banner";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useToastSignal } from "@/hooks/use-toast-signal";
import type { AuditEvent, Invitation } from "@/lib/domain/types";

interface HomeDashboardLiveProps {
  session: Session;
}

interface InvitationActionArgs {
  userId: Id<"users">;
  invitationId: Id<"invitations">;
}

/**
 * Reactive authenticated home dashboard with live entities, invites, and audit events.
 */
export function HomeDashboardLive({ session }: HomeDashboardLiveProps) {
  const { authArgs, isLoading: isAuthLoading, userId } = useAuthUser();
  const showToast = useToastSignal();
  const [pendingInvite, setPendingInvite] = useState<PendingInviteAction | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const listArgs = useMemo(() => authArgs({}), [authArgs]);

  const entityEntriesQuery = useQuery(api.entities.queries.listForUser, listArgs) as
    | EntityMembershipEntry[]
    | undefined;
  const entityEntries = entityEntriesQuery || [];
  const invites = (useQuery(api.invitations.queries.listUserInvitations, listArgs) || []) as Invitation[];
  const audits = (useQuery(api.audit.queries.listRecent, userId ? { userId, limit: 8 } : "skip") || []) as AuditEvent[];
  const isWorkspaceLoading = isAuthLoading || entityEntriesQuery === undefined;

  const acceptInvitation = useMutation(api.invitations.mutations.accept).withOptimisticUpdate((localStore, args) => {
    removeInvitationFromQueries(localStore, args as unknown as InvitationActionArgs);
  });
  const declineInvitation = useMutation(api.invitations.mutations.decline).withOptimisticUpdate((localStore, args) => {
    removeInvitationFromQueries(localStore, args as unknown as InvitationActionArgs);
  });

  async function handleInviteAction(invitationId: string, action: "accept" | "decline") {
    if (!userId || pendingInvite) {
      return;
    }

    setInviteError(null);
    setPendingInvite({ id: invitationId, action });
    try {
      const args = { userId, invitationId: invitationId as Id<"invitations"> };
      if (action === "accept") {
        await acceptInvitation(args);
        showToast("invitation-accepted");
      } else {
        await declineInvitation(args);
        showToast("invitation-declined");
      }
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : `Unable to ${action} invitation.`);
    } finally {
      setPendingInvite(null);
    }
  }

  return (
    <AppShell session={session}>
      {invites.length > 0 ? (
        <PendingInvitationsBanner
          error={inviteError}
          invites={invites}
          onAccept={(invitationId) => void handleInviteAction(invitationId, "accept")}
          onDecline={(invitationId) => void handleInviteAction(invitationId, "decline")}
          pendingInvite={pendingInvite}
        />
      ) : null}

      <section aria-label="Your workspaces">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Your Workspaces</h2>
            <p className="mt-1 text-sm text-foreground/70">
              Households and businesses you collaborate on, all in one place.
            </p>
          </div>
          {entityEntries.length > 0 ? (
            <Button asChild ariaLabel="Create a new entity" className="rounded-lg px-3 py-1.5" variant="secondary">
              <Link href="/entity/create">
                <FolderPlus aria-hidden className="size-4" />
                New Entity
              </Link>
            </Button>
          ) : null}
        </div>
        <EntityCardGrid entries={entityEntries} isLoading={isWorkspaceLoading} />
      </section>

      <Card className="bg-surface">
        <h2 className="text-xs font-semibold tracking-[0.14em] text-foreground/60 uppercase">Recent Activity</h2>
        <div className="mt-3">
          <AuditEventList emptyMessage="No audit events recorded yet." events={audits} />
        </div>
        <Button asChild ariaLabel="Open all audits" className="mt-3 rounded-lg px-3 py-1" variant="secondary">
          <Link href="/audits">View All Audits</Link>
        </Button>
      </Card>
    </AppShell>
  );
}

function removeInvitationFromQueries(localStore: OptimisticLocalStore, args: InvitationActionArgs) {
  const queryEntries = localStore.getAllQueries(api.invitations.queries.listUserInvitations);
  for (const queryEntry of queryEntries) {
    if (!queryEntry.value) continue;
    const invitations = queryEntry.value as Invitation[];
    localStore.setQuery(
      api.invitations.queries.listUserInvitations,
      queryEntry.args,
      invitations.filter((invite) => invite.id !== args.invitationId),
    );
  }
}
