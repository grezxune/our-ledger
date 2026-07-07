import type { Session } from "next-auth";
import { EntityShell } from "@/components/entity/entity-shell";
import { Card } from "@/components/ui/card";
import type { MembershipRole } from "@/lib/domain/types";

interface EntityShellFallbackProps {
  session: Session;
  entityId: string;
  title: string;
  message: string;
  role?: MembershipRole;
}

/**
 * Placeholder entity shell shown while live entity access is resolving.
 * Keeps entity pages inside the shared shell so navigation chrome never
 * flashes away during loading.
 */
export function EntityShellFallback({
  session,
  entityId,
  title,
  message,
  role = "user",
}: EntityShellFallbackProps) {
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
      membership={{
        id: "loading",
        entityId,
        userEmail: session.user?.email || "",
        role,
        createdAt: "",
      }}
      session={session}
    >
      <Card title={title}>
        <p aria-live="polite" className="text-sm text-foreground/75">
          {message}
        </p>
      </Card>
    </EntityShell>
  );
}
