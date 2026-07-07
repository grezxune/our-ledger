"use client";

import { useState } from "react";
import { Check, MailOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { StatusPill } from "@/components/ui/status-pill";
import type { Invitation } from "@/lib/domain/types";

export interface PendingInviteAction {
  id: string;
  action: "accept" | "decline";
}

interface PendingInvitationsBannerProps {
  invites: Invitation[];
  pendingInvite: PendingInviteAction | null;
  error: string | null;
  onAccept: (invitationId: string) => void;
  onDecline: (invitationId: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function formatInviteDate(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "recently" : dateFormatter.format(parsed);
}

/**
 * High-visibility banner listing pending workspace invitations with
 * accept and confirm-to-decline actions. Rendered above all other home
 * content so invitations are impossible to miss.
 */
export function PendingInvitationsBanner({
  invites,
  pendingInvite,
  error,
  onAccept,
  onDecline,
}: PendingInvitationsBannerProps) {
  const [inviteToDecline, setInviteToDecline] = useState<Invitation | null>(null);

  return (
    <section
      aria-label="Pending invitations"
      className="reveal-up rounded-3xl border border-accent/50 bg-accent/10 p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
          <MailOpen className="size-5" />
        </span>
        <div>
          <h2 className="font-serif text-2xl leading-tight">
            {invites.length === 1 ? "You have a pending invitation" : `You have ${invites.length} pending invitations`}
          </h2>
          <p className="mt-1 text-sm text-foreground/75">
            Accept to join the shared workspace, or decline if this was not meant for you.
          </p>
        </div>
      </div>

      <ul className="mt-4 grid gap-3">
        {invites.map((invite) => {
          const isBusy = pendingInvite?.id === invite.id;
          const busyAction = isBusy ? pendingInvite?.action : null;
          return (
            <li
              className="flex flex-col gap-3 rounded-2xl border border-line/80 bg-surface/90 p-4 sm:flex-row sm:items-center sm:justify-between"
              key={invite.id}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{invite.entityName || "Shared workspace invitation"}</p>
                  {invite.entityType ? (
                    <StatusPill tone="neutral">
                      {invite.entityType === "household" ? "Household" : "Business"}
                    </StatusPill>
                  ) : null}
                  <StatusPill tone={invite.role === "owner" ? "accent" : "neutral"}>
                    {invite.role === "owner" ? "Owner access" : "Member access"}
                  </StatusPill>
                </div>
                <p className="mt-1 truncate text-xs text-foreground/70">
                  {invite.invitedByEmail ? `Invited by ${invite.invitedByEmail} · ` : null}
                  Sent to {invite.email} · {formatInviteDate(invite.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  ariaLabel="Accept invitation"
                  disabled={isBusy}
                  onClick={() => onAccept(invite.id)}
                  startIcon={<Check className="size-4" />}
                  type="button"
                >
                  {busyAction === "accept" ? "Accepting..." : "Accept"}
                </Button>
                <Button
                  ariaLabel="Decline invitation"
                  disabled={isBusy}
                  onClick={() => setInviteToDecline(invite)}
                  startIcon={<X className="size-4" />}
                  type="button"
                  variant="secondary"
                >
                  {busyAction === "decline" ? "Declining..." : "Decline"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {error ? <p className="mt-3 text-sm text-critical">{error}</p> : null}

      <ConfirmationModal
        confirmIcon={<X className="size-4" />}
        confirmLabel="Decline Invitation"
        description={
          inviteToDecline
            ? `Decline the ${inviteToDecline.role} invitation${inviteToDecline.entityName ? ` to ${inviteToDecline.entityName}` : ""}? An owner will need to invite you again if you change your mind.`
            : ""
        }
        onClose={() => setInviteToDecline(null)}
        onConfirm={() => {
          if (inviteToDecline) {
            onDecline(inviteToDecline.id);
          }
        }}
        open={Boolean(inviteToDecline)}
        title="Decline invitation"
      />
    </section>
  );
}
