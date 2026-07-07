"use client";

import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import type { Membership } from "@/lib/domain/types";

interface MembersTableProps {
  members: Membership[];
  isOwner: boolean;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function formatJoinedDate(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
}

/**
 * Dense member roster table (email, role, joined date) with a
 * collaborate call-to-action when the entity only has one member.
 */
export function MembersTable({ members, isOwner }: MembersTableProps) {
  return (
    <>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line/80 text-xs tracking-[0.08em] text-foreground/60 uppercase">
            <th className="py-2 pr-3 font-semibold" scope="col">
              Member
            </th>
            <th className="py-2 pr-3 font-semibold" scope="col">
              Role
            </th>
            <th className="hidden py-2 font-semibold sm:table-cell" scope="col">
              Joined
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {members.map((member) => (
            <tr key={member.id}>
              <td className="max-w-0 py-2 pr-3">
                <span className="block truncate font-medium">{member.userEmail}</span>
                <span className="mt-0.5 block text-xs text-foreground/60 sm:hidden">
                  Joined {formatJoinedDate(member.createdAt)}
                </span>
              </td>
              <td className="py-2 pr-3">
                <StatusPill tone={member.role === "owner" ? "accent" : "neutral"}>
                  {member.role === "owner" ? "Owner" : "Member"}
                </StatusPill>
              </td>
              <td className="hidden py-2 whitespace-nowrap text-foreground/70 sm:table-cell">
                {formatJoinedDate(member.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {members.length <= 1 ? (
        <EmptyState
          action={
            isOwner ? (
              <Button
                ariaLabel="Jump to the invite form"
                onClick={() => document.getElementById("invite-email")?.focus()}
                startIcon={<UserPlus className="size-4" />}
                type="button"
              >
                Send an Invite
              </Button>
            ) : undefined
          }
          className="mt-4"
          description={
            isOwner
              ? "Shared visibility works best with company. Invite a partner or teammate by email."
              : "Ask an entity owner to send an invitation so others can collaborate here."
          }
          icon={<UserPlus className="size-5" />}
          title="Invite someone to collaborate"
        />
      ) : null}
    </>
  );
}
