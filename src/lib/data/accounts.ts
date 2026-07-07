import "server-only";
import { api } from "@convex/_generated/api";
import type { AccountPurpose, EntityAccount } from "@/lib/domain/types";
import { asId, createAuthenticatedConvexClient } from "@/lib/data/convex";
import { ensureUser } from "@/lib/data/users";

async function requireUserId(userEmail: string) {
  const user = await ensureUser(userEmail);
  return asId<"users">(user.id);
}

/**
 * Lists user-defined accounts linked to an entity.
 */
export async function listEntityAccounts(userEmail: string, entityId: string): Promise<EntityAccount[]> {
  const userId = await requireUserId(userEmail);
  const client = await createAuthenticatedConvexClient(userEmail);

  return client.query(api.accounts.queries.listByEntity, {
    userId,
    entityId: asId<"entities">(entityId),
  });
}

/**
 * Creates an entity account for budget paid-from attribution.
 */
export async function createEntityAccount(
  userEmail: string,
  entityId: string,
  input: {
    name: string;
    currency: string;
    purpose: AccountPurpose;
    institutionId: string;
  },
): Promise<string> {
  const userId = await requireUserId(userEmail);
  const client = await createAuthenticatedConvexClient(userEmail);

  return client.mutation(api.accounts.mutations.create, {
    userId,
    entityId: asId<"entities">(entityId),
    input: {
      ...input,
      institutionId: asId<"entityInstitutions">(input.institutionId),
    },
  });
}
