"use client";

import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import type { AccountFormInstitutionOption } from "@/components/entity/account-form-modal";

interface UseEntityInstitutionsResult {
  /** Queried institutions merged with any created during this session. */
  institutions: AccountFormInstitutionOption[];
  /** Tracks a freshly created institution so selects update immediately. */
  rememberInstitution: (institution: AccountFormInstitutionOption) => void;
  /** Creates an institution from add-institution form data. */
  createInstitutionAction: (formData: FormData) => Promise<AccountFormInstitutionOption>;
}

/**
 * Institution options + in-select "Add Institution" creation flow shared by
 * account form surfaces.
 */
export function useEntityInstitutions(
  entityId: Id<"entities">,
  userId: Id<"users"> | null,
): UseEntityInstitutionsResult {
  const queryArgs = useMemo(() => (userId ? { userId, entityId } : "skip" as const), [entityId, userId]);
  const institutionsQuery = useQuery(api.institutions.queries.listByEntity, queryArgs);
  const createInstitution = useMutation(api.institutions.mutations.create);
  const [addedInstitutions, setAddedInstitutions] = useState<AccountFormInstitutionOption[]>([]);

  const institutions = useMemo(() => {
    const queried = (institutionsQuery || []) as AccountFormInstitutionOption[];
    const institutionMap = new Map<string, AccountFormInstitutionOption>();
    [...queried, ...addedInstitutions].forEach((institution) => {
      institutionMap.set(institution.id, institution);
    });
    return [...institutionMap.values()].sort((left, right) => left.name.localeCompare(right.name));
  }, [addedInstitutions, institutionsQuery]);

  const rememberInstitution = useCallback((institution: AccountFormInstitutionOption) => {
    setAddedInstitutions((current) =>
      current.some((item) => item.id === institution.id) ? current : [...current, institution],
    );
  }, []);

  const createInstitutionAction = useCallback(
    async (formData: FormData) => {
      if (!userId) {
        throw new Error("Authentication required.");
      }
      const name = String(formData.get("name") || "").trim();
      const institutionId = await createInstitution({ userId, entityId, input: { name } });
      const createdInstitution = { id: String(institutionId), name };
      rememberInstitution(createdInstitution);
      return createdInstitution;
    },
    [createInstitution, entityId, rememberInstitution, userId],
  );

  return { institutions, rememberInstitution, createInstitutionAction };
}
