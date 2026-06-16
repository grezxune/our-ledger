"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputField, SelectField } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import {
  ADD_INSTITUTION_OPTION,
  buildNamedEntityOptions,
  hasRealSelection,
} from "@/lib/domain/expense-form";
import { ACCOUNT_PURPOSE_OPTIONS } from "@/lib/domain/options";
import type { AccountPurpose } from "@/lib/domain/types";

export interface AccountFormInstitutionOption {
  id: string;
  name: string;
}

export interface AccountFormInitialValues {
  name: string;
  currency: string;
  purpose: AccountPurpose;
  institutionId?: string;
}

interface AccountFormModalProps {
  open: boolean;
  title: string;
  submitLabel: string;
  entityCurrency: string;
  institutions: AccountFormInstitutionOption[];
  initialValues?: Partial<AccountFormInitialValues>;
  onClose: () => void;
  submitAction: (formData: FormData) => Promise<void>;
  createInstitutionAction: (formData: FormData) => Promise<AccountFormInstitutionOption>;
  onInstitutionCreated: (institution: AccountFormInstitutionOption) => void;
}

/**
 * Shared add/edit account modal with nested institution creation flow.
 */
export function AccountFormModal(props: AccountFormModalProps) {
  if (!props.open) {
    return null;
  }

  return (
    <AccountFormModalInner
      key={[
        props.title,
        props.initialValues?.name || "",
        props.initialValues?.currency || props.entityCurrency,
        props.initialValues?.purpose || "other",
        props.initialValues?.institutionId || props.institutions[0]?.id || "",
      ].join("|")}
      {...props}
    />
  );
}

function AccountFormModalInner({
  title,
  submitLabel,
  entityCurrency,
  institutions,
  initialValues,
  onClose,
  submitAction,
  createInstitutionAction,
  onInstitutionCreated,
}: Omit<AccountFormModalProps, "open">) {
  const [isInstitutionModalOpen, setIsInstitutionModalOpen] = useState(false);
  const [accountPurpose, setAccountPurpose] = useState<AccountPurpose>(initialValues?.purpose || "other");
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(
    initialValues?.institutionId || institutions[0]?.id || "",
  );
  const [accountError, setAccountError] = useState<string | null>(null);
  const [institutionError, setInstitutionError] = useState<string | null>(null);
  const institutionOptions = useMemo(
    () =>
      buildNamedEntityOptions(
        institutions,
        "Add institution to continue",
        ADD_INSTITUTION_OPTION,
        "Add Institution",
      ),
    [institutions],
  );
  const resolvedInstitutionId = institutions.some((institution) => institution.id === selectedInstitutionId)
    ? selectedInstitutionId
    : institutions[0]?.id || selectedInstitutionId;
  const hasRealInstitution = hasRealSelection(
    institutions.length,
    resolvedInstitutionId,
    ADD_INSTITUTION_OPTION,
  );

  async function handleInstitutionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInstitutionError(null);
    const formData = new FormData(event.currentTarget);

    try {
      const institution = await createInstitutionAction(formData);
      onInstitutionCreated(institution);
      setSelectedInstitutionId(institution.id);
      setIsInstitutionModalOpen(false);
      event.currentTarget.reset();
    } catch (error) {
      setInstitutionError(error instanceof Error ? error.message : "Unable to save institution.");
    }
  }

  async function handleAccountSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAccountError(null);
    if (!hasRealInstitution) {
      setAccountError("Please select a valid institution.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    try {
      await submitAction(formData);
      onClose();
      event.currentTarget.reset();
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "Unable to save account.");
    }
  }

  return (
    <>
      <Modal onClose={onClose} open title={title}>
        <form className="grid gap-3" onSubmit={handleAccountSubmit}>
          <InputField
            defaultValue={initialValues?.name || ""}
            label="Account Name"
            name="name"
            required
          />
          <InputField
            defaultValue={initialValues?.currency || entityCurrency}
            label="Currency"
            name="currency"
            required
          />
          <SelectField
            label="Account Purpose"
            name="purpose"
            onChange={(event) => setAccountPurpose(event.target.value as AccountPurpose)}
            options={[...ACCOUNT_PURPOSE_OPTIONS]}
            value={accountPurpose}
          />
          <SelectField
            label="Institution"
            name="institutionId"
            onChange={(event) => {
              const value = event.target.value;
              setSelectedInstitutionId(value);
              if (value === ADD_INSTITUTION_OPTION) {
                setInstitutionError(null);
                setIsInstitutionModalOpen(true);
              }
            }}
            options={institutionOptions}
            required
            value={resolvedInstitutionId}
          />
          {institutions.length === 0 ? (
            <p className="text-xs text-foreground/75">
              No institutions yet. Choose &quot;Add institution to continue&quot; in the Institution dropdown.
            </p>
          ) : null}
          {accountError ? <p className="text-sm text-red-500">{accountError}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button ariaLabel={submitLabel} disabled={!hasRealInstitution} startIcon={<Save className="size-4" />} type="submit">
              {submitLabel}
            </Button>
            <Button ariaLabel="Cancel account form" onClick={onClose} startIcon={<X className="size-4" />} type="button" variant="secondary">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        onClose={() => {
          setInstitutionError(null);
          setIsInstitutionModalOpen(false);
        }}
        open={isInstitutionModalOpen}
        title="Add Institution"
      >
        <form className="grid gap-3" onSubmit={handleInstitutionSubmit}>
          <InputField label="Institution Name" name="name" required />
          {institutionError ? <p className="text-sm text-red-500">{institutionError}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button ariaLabel="Save institution" startIcon={<Save className="size-4" />} type="submit" variant="secondary">
              Save Institution
            </Button>
            <Button ariaLabel="Cancel institution form" onClick={() => setIsInstitutionModalOpen(false)} startIcon={<X className="size-4" />} type="button" variant="secondary">
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
