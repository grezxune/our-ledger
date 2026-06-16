import { EntityAccountsLive } from "@/components/entity/entity-accounts-live";
import { requireAuthSession } from "@/lib/auth/session";

interface EntityAccountsPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Entity accounts route for managing user-defined monthly report accounts.
 */
export default async function EntityAccountsPage({ params }: EntityAccountsPageProps) {
  const { id } = await params;
  const session = await requireAuthSession();
  return <EntityAccountsLive entityId={id} session={session} />;
}
