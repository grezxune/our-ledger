"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Save, X } from "lucide-react";
import { AddInstitutionModal } from "@/components/entity/add-institution-modal";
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
 * The inner form remounts (via `key`) whenever the edited account changes so
 * field defaults always reflect the current selection.
 */
export function AccountFormModal(props: AccountFormModalProps) {
  if (!props.open) {
    return null;
  }

  // NOTE: props are forwarded explicitly (no `{...spread}` next to `key`)
  // because key-adjacent spreads force the classic JSX runtime in bun tests.
  return (
    <AccountFormModalInner
      createInstitutionAction={props.createInstitutionAction}
      entityCurrency={props.entityCurrency}
      initialValues={props.initialValues}
      institutions={props.institutions}
      // The key identifies which account is being edited; deriving it from the
      // institutions list would remount (and clear) the form when an
      // institution is created mid-flow.
      key={[
        props.title,
        props.initialValues?.name || "",
        props.initialValues?.currency || props.entityCurrency,
        props.initialValues?.purpose || "other",
        props.initialValues?.institutionId || "",
      ].join("|")}
      onClose={props.onClose}
      onInstitutionCreated={props.onInstitutionCreated}
      submitAction={props.submitAction}
      submitLabel={props.submitLabel}
      title={props.title}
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
          {accountError ? <p className="text-sm text-critical">{accountError}</p> : null}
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

      <AddInstitutionModal
        createInstitutionAction={createInstitutionAction}
        onClose={() => setIsInstitutionModalOpen(false)}
        onCreated={(institution) => {
          onInstitutionCreated(institution);
          setSelectedInstitutionId(institution.id);
          setIsInstitutionModalOpen(false);
        }}
        open={isInstitutionModalOpen}
      />
    </>
  );
}
