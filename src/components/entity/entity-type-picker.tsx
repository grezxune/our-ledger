import { Briefcase, Check, Home } from "lucide-react";
import type { EntityType } from "@/lib/domain/types";

interface EntityTypePickerProps {
  defaultValue?: EntityType;
}

const ENTITY_TYPE_CHOICES: Array<{
  value: EntityType;
  label: string;
  description: string;
  icon: typeof Home;
}> = [
  {
    value: "household",
    label: "Household",
    description: "Shared finances for your home, family, or partners.",
    icon: Home,
  },
  {
    value: "business",
    label: "Business",
    description: "Track operations for a company or side venture.",
    icon: Briefcase,
  },
];

/**
 * Visual segmented entity-type choice rendered as two selectable cards.
 * Uses native radio inputs so keyboard arrow-key selection and form
 * submission work without extra wiring.
 */
export function EntityTypePicker({ defaultValue = "household" }: EntityTypePickerProps) {
  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm font-medium">Entity Type</legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {ENTITY_TYPE_CHOICES.map((choice) => {
          const Icon = choice.icon;
          return (
            <label
              className="group relative flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-4 transition focus-within:ring-2 focus-within:ring-accent-strong has-[:checked]:border-accent has-[:checked]:bg-accent/10"
              key={choice.value}
            >
              <input
                className="sr-only"
                defaultChecked={choice.value === defaultValue}
                name="type"
                type="radio"
                value={choice.value}
              />
              <span
                aria-hidden
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-foreground/70 transition group-has-[:checked]:bg-accent/20 group-has-[:checked]:text-accent-strong"
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 pr-6">
                <span className="block text-sm font-semibold">{choice.label}</span>
                <span className="mt-0.5 block text-sm text-foreground/65">{choice.description}</span>
              </span>
              <span
                aria-hidden
                className="absolute right-3 top-3 hidden text-accent-strong group-has-[:checked]:block"
              >
                <Check className="size-4" />
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
