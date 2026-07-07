"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Loader2, Save } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import { EntityProfileFields } from "@/components/entity/entity-profile-fields";
import { EntityShell } from "@/components/entity/entity-shell";
import { EntityShellFallback } from "@/components/entity/entity-shell-fallback";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { useToastSignal } from "@/hooks/use-toast-signal";
import { parseEntityAddressFormData } from "@/lib/domain/entity-address-form";

interface EntityUpdateLiveProps {
  session: Session;
  entityId: string;
}

/**
 * Owner-only live entity settings editor sharing form standards with the
 * create flow.
 */
export function EntityUpdateLive({ session, entityId }: EntityUpdateLiveProps) {
  const { entity, isLoading, userId, membership } = useEntityAccess(entityId, { requireOwner: true });
  const updateEntity = useMutation(api.entities.mutations.update);
  const showToast = useToastSignal();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleUpdate(formData: FormData) {
    if (!userId || !entity || isSaving) {
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const address = parseEntityAddressFormData(formData);
      await updateEntity({
        userId,
        entityId: entity.id,
        input: {
          name: String(formData.get("name") || "").trim(),
          address,
          currency: String(formData.get("currency") || "USD").trim().toUpperCase(),
          description: String(formData.get("description") || "").trim() || undefined,
        },
      });
      showToast("entity-updated");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update entity.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading || !entity || !membership) {
    return (
      <EntityShellFallback
        entityId={entityId}
        message="Loading entity settings..."
        role="owner"
        session={session}
        title="Entity Settings"
      />
    );
  }

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <Card title="Entity Settings">
        <p className="text-sm text-foreground/70">
          Update the profile everyone in this entity sees. Changes apply immediately.
        </p>
        <form action={handleUpdate} className="mt-4 grid gap-4 sm:grid-cols-2">
          <EntityProfileFields entity={entity} />
          {error ? (
            <p className="rounded-xl bg-critical-soft px-3 py-2 text-sm text-critical sm:col-span-2" role="alert">
              {error}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <Button
              ariaLabel="Save entity changes"
              disabled={!userId || isSaving}
              startIcon={
                isSaving ? (
                  <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                ) : (
                  <Save className="size-4" />
                )
              }
              type="submit"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </EntityShell>
  );
}
