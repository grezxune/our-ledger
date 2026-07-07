"use client";

import { useState } from "react";
import { MailPlus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { InputField, SelectField } from "@/components/ui/field";
import { StatusPill, type StatusPillTone } from "@/components/ui/status-pill";
import type { Invitation, InviteStatus } from "@/lib/domain/types";

interface MembersInvitePanelProps {
  invitations: Invitation[];
  error: string | null;
  onCreateInvitation: (formData: FormData) => Promise<void>;
  onRevoke: (invitationId: string) => void;
}

const INVITE_ROLE_OPTIONS = [
  { label: "User", value: "user" },
  { label: "Owner", value: "owner" },
];

const STATUS_META: Record<InviteStatus, { label: string; tone: StatusPillTone }> = {
  pending: { label: "Pending", tone: "warning" },
  accepted: { label: "Accepted", tone: "positive" },
  declined: { label: "Declined", tone: "neutral" },
  revoked: { label: "Revoked", tone: "critical" },
  expired: { label: "Expired", tone: "neutral" },
};

const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function formatInvitedDate(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
}

/**
 * Owner-only invitation panel: email + role invite form plus the
 * invitation history list with confirm-to-revoke for pending invites.
 */
export function MembersInvitePanel({ invitations, error, onCreateInvitation, onRevoke }: MembersInvitePanelProps) {
  const [inviteToRevoke, setInviteToRevoke] = useState<Invitation | null>(null);

  return (
    <>
      <form action={onCreateInvitation} className="flex flex-col gap-3">
        <InputField id="invite-email" label="Invite Email" name="email" placeholder="name@example.com" required type="email" />
        <SelectField defaultValue="user" label="Role" name="role" options={INVITE_ROLE_OPTIONS} />
        <Button ariaLabel="Send invitation" startIcon={<Send className="size-4" />} type="submit">
          Send Invite
        </Button>
      </form>
      {error ? <p className="mt-3 text-sm text-critical">{error}</p> : null}

      <h3 className="mt-6 text-xs font-semibold tracking-[0.14em] text-foreground/60 uppercase">Invitation History</h3>
      {invitations.length === 0 ? (
        <EmptyState
          action={
            <Button
              ariaLabel="Jump to the invite form"
              onClick={() => document.getElementById("invite-email")?.focus()}
              startIcon={<MailPlus className="size-4" />}
              type="button"
              variant="secondary"
            >
              Invite by Email
            </Button>
          }
          className="mt-3 px-4 py-6"
          description="Invites you send will appear here with their status."
          title="No invitations yet"
        />
      ) : (
        <ul className="mt-2 divide-y divide-line/60">
          {invitations.map((invite) => {
            const status = STATUS_META[invite.status] || STATUS_META.pending;
            return (
              <li className="flex items-center justify-between gap-3 py-2" key={invite.id}>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{invite.email}</p>
                  <p className="mt-0.5 text-xs text-foreground/60">
                    {invite.role === "owner" ? "Owner" : "User"} · Invited {formatInvitedDate(invite.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <StatusPill tone={status.tone}>{status.label}</StatusPill>
                  {invite.status === "pending" ? (
                    <Button
                      ariaLabel={`Revoke invitation for ${invite.email}`}
                      iconOnly
                      onClick={() => setInviteToRevoke(invite)}
                      tooltip="Revoke invitation"
                      type="button"
                      variant="danger"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmationModal
        confirmIcon={<Trash2 className="size-4" />}
        confirmLabel="Revoke Invitation"
        description={
          inviteToRevoke
            ? `Revoke the pending invitation for ${inviteToRevoke.email}? They will no longer be able to join with this invite.`
            : ""
        }
        onClose={() => setInviteToRevoke(null)}
        onConfirm={() => {
          if (inviteToRevoke) {
            onRevoke(inviteToRevoke.id);
          }
        }}
        open={Boolean(inviteToRevoke)}
        title="Revoke invitation"
      />
    </>
  );
}
