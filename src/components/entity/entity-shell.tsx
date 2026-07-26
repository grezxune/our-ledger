import type { Session } from "next-auth";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { EntityNav } from "@/components/entity/entity-nav";
import type { Entity, Membership } from "@/lib/domain/types";

interface EntityShellProps {
  session: Session;
  entity: Entity;
  membership: Membership;
  children: ReactNode;
}

const ENTITY_TYPE_LABELS: Record<Entity["type"], string> = {
  household: "Household",
  business: "Business",
};

const ROLE_LABELS: Record<Membership["role"], string> = {
  owner: "Owner",
  user: "Member",
};

/**
 * Shared shell for entity pages: prominent entity identity, type and role
 * context pills, muted address/currency metadata, and route-aware section
 * navigation.
 */
export function EntityShell({ session, entity, membership, children }: EntityShellProps) {
  return (
    <AppShell session={session}>
      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="text-2xl font-semibold tracking-tight">{entity.name}</h1>
              <span className="flex flex-wrap items-center gap-2">
                <StatusPill tone="accent">{ENTITY_TYPE_LABELS[entity.type]}</StatusPill>
                <StatusPill tone="neutral">Your role: {ROLE_LABELS[membership.role]}</StatusPill>
              </span>
            </div>
            <p className="text-sm text-foreground/60">
              {entity.address.formatted} · {entity.currency}
            </p>
          </div>
          <EntityNav entityId={entity.id} entityName={entity.name} role={membership.role} />
        </div>
      </Card>
      {children}
    </AppShell>
  );
}
