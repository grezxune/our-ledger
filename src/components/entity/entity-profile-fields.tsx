import { AddressAutocompleteField } from "@/components/entity/address-autocomplete-field";
import { InputField, SelectField, TextareaField } from "@/components/ui/field";
import { CURRENCY_OPTIONS } from "@/lib/domain/options";
import type { Entity } from "@/lib/domain/types";

interface EntityProfileFieldsProps {
  /** Existing entity when editing; omit for the create flow. */
  entity?: Pick<Entity, "name" | "currency" | "address" | "description">;
}

/**
 * Shared name/currency/address/description fields used by the entity create
 * and update forms so both flows stay in lockstep. Render inside a
 * `grid sm:grid-cols-2` form.
 */
export function EntityProfileFields({ entity }: EntityProfileFieldsProps) {
  return (
    <>
      <InputField
        defaultValue={entity?.name}
        label="Name"
        name="name"
        placeholder="e.g. Our Home"
        required
      />
      <SelectField
        defaultValue={entity?.currency || "USD"}
        label="Currency"
        name="currency"
        options={[...CURRENCY_OPTIONS]}
      />
      <AddressAutocompleteField defaultValue={entity?.address} />
      <div className="sm:col-span-2">
        <TextareaField
          defaultValue={entity?.description}
          label="Description (optional)"
          name="description"
          placeholder="What is this space for?"
          rows={3}
        />
      </div>
    </>
  );
}
