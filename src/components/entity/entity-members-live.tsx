"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { EntityShell } from "@/components/entity/entity-shell";
import { EntityShellFallback } from "@/components/entity/entity-shell-fallback";
import { MembersInvitePanel } from "@/components/entity/members-invite-panel";
import { MembersTable } from "@/components/entity/members-table";
import { Card } from "@/components/ui/card";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { useToastSignal } from "@/hooks/use-toast-signal";
import type { Invitation, Membership } from "@/lib/domain/types";

interface EntityMembersLiveProps {
  session: Session;
  entityId: string;
}

/**
 * Live members + invitation management experience.
 */
export function EntityMembersLive({ session, entityId }: EntityMembersLiveProps) {
  const { entity, isLoading, membership, userId } = useEntityAccess(entityId);
  const showToast = useToastSignal();
  const resolvedEntityId = entityId as Id<"entities">;
  const createInvitation = useMutation(api.invitations.mutations.create);
  const revokeInvitation = useMutation(api.invitations.mutations.revoke);
  const [error, setError] = useState<string | null>(null);
  const isOwner = membership?.role === "owner";

  const memberQueryArgs = useMemo(
    () => (userId ? { userId, entityId: resolvedEntityId } : "skip"),
    [resolvedEntityId, userId],
  );
  const ownerInviteQueryArgs = useMemo(
    () => (userId && membership?.role === "owner" ? { userId, entityId: resolvedEntityId } : "skip"),
    [membership?.role, resolvedEntityId, userId],
  );

  const members = (useQuery(api.entities.queries.listMembersForEntity, memberQueryArgs) || []) as Membership[];
  const invitations = (useQuery(api.invitations.queries.listEntityInvitations, ownerInviteQueryArgs) || []) as Invitation[];

  async function handleCreateInvitation(formData: FormData) {
    if (!userId) {
      return;
    }

    setError(null);
    try {
      await createInvitation({
        userId,
        entityId: resolvedEntityId,
        inviteEmail: String(formData.get("email") || "").trim().toLowerCase(),
        role: (formData.get("role") as "owner" | "user") || "user",
      });
      showToast("invitation-created");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to send invitation.");
    }
  }

  async function handleRevoke(invitationId: string) {
    if (!userId) {
      return;
    }

    setError(null);
    try {
      await revokeInvitation({ userId, invitationId: invitationId as Id<"invitations"> });
      showToast("invitation-revoked");
    } catch (revokeError) {
      setError(revokeError instanceof Error ? revokeError.message : "Unable to revoke invitation.");
    }
  }

  if (isLoading || !entity || !membership) {
    return <EntityShellFallback entityId={entityId} message="Loading members..." session={session} title="Members" />;
  }

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Members">
          <MembersTable isOwner={isOwner} members={members} />
        </Card>

        <Card title="Invitations">
          {isOwner ? (
            <MembersInvitePanel
              error={error}
              invitations={invitations}
              onCreateInvitation={handleCreateInvitation}
              onRevoke={(invitationId) => void handleRevoke(invitationId)}
            />
          ) : (
            <p className="text-sm text-foreground/75">
              Invite management is available to entity owners. Ask an owner to add or remove collaborators.
            </p>
          )}
        </Card>
      </div>
    </EntityShell>
  );
}
