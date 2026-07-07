"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { FolderPlus, Loader2 } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import { EntityProfileFields } from "@/components/entity/entity-profile-fields";
import { EntityTypePicker } from "@/components/entity/entity-type-picker";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthUser } from "@/hooks/use-auth-user";
import { parseEntityAddressFormData } from "@/lib/domain/entity-address-form";
import { withToast } from "@/lib/navigation/toast";

interface CreateEntityLiveProps {
  session: Session;
}

/**
 * Client-side entity creation form using Convex mutations. Creation
 * auto-provisions a working budget server-side, so success lands the user
 * on a ready-to-use entity dashboard.
 */
export function CreateEntityLive({ session }: CreateEntityLiveProps) {
  const router = useRouter();
  const { userId } = useAuthUser();
  const createEntity = useMutation(api.entities.mutations.create);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleCreate(formData: FormData) {
    if (!userId || isSaving) {
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const address = parseEntityAddressFormData(formData);
      const entity = await createEntity({
        userId,
        input: {
          type: (formData.get("type") as "household" | "business") || "household",
          name: String(formData.get("name") || "").trim(),
          address,
          currency: String(formData.get("currency") || "USD").trim().toUpperCase(),
          description: String(formData.get("description") || "").trim() || undefined,
        },
      });

      router.push(withToast(`/entity/${entity.id}`, "entity-created"));
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create entity.");
      setIsSaving(false);
    }
  }

  return (
    <AppShell session={session}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
        <div className="reveal-up">
          <h1 className="font-serif text-3xl leading-tight">Create a shared space</h1>
          <p className="mt-2 text-sm text-foreground/70">
            Set up a household or business entity. We&apos;ll start a working budget for you
            automatically so you can begin planning right away.
          </p>
        </div>
        <Card className="reveal-up reveal-delay-1">
          <form action={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <EntityTypePicker />
            <EntityProfileFields />
            {error ? (
              <p className="rounded-xl bg-critical-soft px-3 py-2 text-sm text-critical sm:col-span-2" role="alert">
                {error}
              </p>
            ) : null}
            <div className="sm:col-span-2">
              <Button
                ariaLabel="Create entity"
                disabled={!userId || isSaving}
                startIcon={
                  isSaving ? (
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                  ) : (
                    <FolderPlus className="size-4" />
                  )
                }
                type="submit"
              >
                {isSaving ? "Creating..." : "Create Entity"}
              </Button>
              <p className="mt-2 text-xs text-foreground/60">
                You can invite collaborators after creating.
              </p>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
