import { EntityStatementsLive } from "@/components/entity/entity-statements-live";
import { EntityShell } from "@/components/entity/entity-shell";
import { requireAuthSession } from "@/lib/auth/session";
import { getEntityForUser, requireMembership } from "@/lib/data/entities";

interface StatementsPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Entity AI statements section for uploading and analyzing credit card / bank statements.
 */
export default async function EntityStatementsPage({ params }: StatementsPageProps) {
  const { id } = await params;
  const session = await requireAuthSession();
  const email = session.user?.email?.toLowerCase();
  if (!email) {
    throw new Error("Session missing email.");
  }

  const [entity, membership] = await Promise.all([
    getEntityForUser(email, id),
    requireMembership(email, id),
  ]);

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <EntityStatementsLive currency={entity.currency} entityId={id} />
    </EntityShell>
  );
}
