"use client";

import { AccountFormModal, type AccountFormInstitutionOption } from "@/components/entity/account-form-modal";
import type { AccountPurpose } from "@/lib/domain/types";

interface AddAccountModalProps {
  open: boolean;
  onClose: () => void;
  entityCurrency: string;
  institutions: AccountFormInstitutionOption[];
  createAccountAction: (formData: FormData) => Promise<{
    id: string;
    name: string;
    purpose: AccountPurpose;
  }>;
  createInstitutionAction: (formData: FormData) => Promise<AccountFormInstitutionOption>;
  onAccountCreated: (account: { id: string; name: string; purpose: AccountPurpose }) => void;
  onInstitutionCreated: (institution: AccountFormInstitutionOption) => void;
}

/**
 * Backward-compatible add-account modal that delegates to the shared account form modal.
 */
export function AddAccountModal({
  open,
  onClose,
  entityCurrency,
  institutions,
  createAccountAction,
  createInstitutionAction,
  onAccountCreated,
  onInstitutionCreated,
}: AddAccountModalProps) {
  return (
    <AccountFormModal
      createInstitutionAction={createInstitutionAction}
      entityCurrency={entityCurrency}
      institutions={institutions}
      onClose={onClose}
      onInstitutionCreated={onInstitutionCreated}
      open={open}
      submitAction={async (formData) => {
        const account = await createAccountAction(formData);
        onAccountCreated(account);
      }}
      submitLabel="Save Account"
      title="Add Account"
    />
  );
}
