"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { AccountFormInstitutionOption } from "@/components/entity/account-form-modal";

interface AddInstitutionModalProps {
  open: boolean;
  onClose: () => void;
  createInstitutionAction: (formData: FormData) => Promise<AccountFormInstitutionOption>;
  onCreated: (institution: AccountFormInstitutionOption) => void;
}

/**
 * Nested institution-creation modal used by the account form when the user
 * picks the in-select "Add Institution" CTA option.
 */
export function AddInstitutionModal({
  open,
  onClose,
  createInstitutionAction,
  onCreated,
}: AddInstitutionModalProps) {
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;

    try {
      const institution = await createInstitutionAction(new FormData(form));
      onCreated(institution);
      form.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save institution.");
    }
  }

  return (
    <Modal
      onClose={() => {
        setError(null);
        onClose();
      }}
      open={open}
      title="Add Institution"
    >
      <form className="grid gap-3" onSubmit={handleSubmit}>
        <InputField label="Institution Name" name="name" required />
        {error ? <p className="text-sm text-critical">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button ariaLabel="Save institution" startIcon={<Save className="size-4" />} type="submit" variant="secondary">
            Save Institution
          </Button>
          <Button ariaLabel="Cancel institution form" onClick={onClose} startIcon={<X className="size-4" />} type="button" variant="secondary">
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
