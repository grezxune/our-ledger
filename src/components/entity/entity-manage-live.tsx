"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { FileText, FileUp, Loader2 } from "lucide-react";
import type { Session } from "next-auth";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { EntitySectionCards } from "@/components/entity/entity-section-cards";
import { EntityShell } from "@/components/entity/entity-shell";
import { EntityShellFallback } from "@/components/entity/entity-shell-fallback";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InputField } from "@/components/ui/field";
import { useEntityAccess } from "@/hooks/use-entity-access";
import { useToastSignal } from "@/hooks/use-toast-signal";
import type { EntityDocument } from "@/lib/domain/types";

interface EntityManageLiveProps {
  session: Session;
  entityId: string;
}

/**
 * Entity manage hub: section shortcut cards plus the document upload area
 * with recent uploads.
 */
export function EntityManageLive({ session, entityId }: EntityManageLiveProps) {
  const { entity, isLoading, membership, userId } = useEntityAccess(entityId);
  const showToast = useToastSignal();
  const resolvedEntityId = entityId as Id<"entities">;
  const queryArgs = useMemo(
    () => (userId ? { userId, entityId: resolvedEntityId } : "skip"),
    [resolvedEntityId, userId],
  );
  const allDocuments = (useQuery(api.documents.queries.listByEntity, queryArgs) || []) as EntityDocument[];
  const documents = allDocuments.slice(0, 5);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploading) {
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch(`/api/entity/${entityId}/documents`, {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to upload document.");
      }

      form.reset();
      showToast("document-uploaded");
    } catch (uploadFailure) {
      setUploadError(uploadFailure instanceof Error ? uploadFailure.message : "Unable to upload document.");
    } finally {
      setIsUploading(false);
    }
  }

  if (isLoading || !entity || !membership) {
    return (
      <EntityShellFallback
        entityId={entityId}
        message="Loading entity tools..."
        session={session}
        title="Manage"
      />
    );
  }

  return (
    <EntityShell entity={entity} membership={membership} session={session}>
      <Card title="Entity Sections">
        <p className="text-sm text-foreground/70">
          Jump into any part of this entity&apos;s record keeping.
        </p>
        <div className="mt-4">
          <EntitySectionCards entityId={entityId} role={membership.role} />
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Document Upload">
          <form className="flex flex-col gap-3" onSubmit={handleUpload}>
            <InputField label="Link to Transaction ID (optional)" name="sourceTransactionId" />
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">Document File</span>
              <input className="rounded-xl border border-line bg-surface px-3 py-2" name="file" required type="file" />
            </label>
            {uploadError ? (
              <p className="rounded-xl bg-critical-soft px-3 py-2 text-sm text-critical" role="alert">
                {uploadError}
              </p>
            ) : null}
            <div>
              <Button
                ariaLabel="Upload document"
                disabled={isUploading}
                startIcon={
                  isUploading ? (
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
                  ) : (
                    <FileUp className="size-4" />
                  )
                }
                type="submit"
              >
                {isUploading ? "Uploading..." : "Upload"}
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Recent Uploads">
          {documents.length === 0 ? (
            <EmptyState
              description="Upload your first statement or receipt using the form on this page."
              icon={<FileText className="size-5" />}
              title="No documents yet"
            />
          ) : (
            <ul className="divide-y divide-line/60 text-sm">
              {documents.map((item) => (
                <li className="flex items-center justify-between gap-3 py-2" key={item.id}>
                  <span className="min-w-0 truncate font-medium">{item.fileName}</span>
                  <span className="shrink-0 text-xs text-foreground/60">
                    {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </EntityShell>
  );
}
