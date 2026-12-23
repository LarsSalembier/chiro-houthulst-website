"use client";

import { Checkbox } from "@heroui/react";
import { FormSection, SwitchField } from "~/components/admin/fields";
import { SettingsForm } from "~/components/admin/settings-form";
import type { SiteSettings } from "~/features/settings/schema";

/**
 * What the website shows of the people: who leads which afdeling (or a
 * surprise until it's announced), and who stands at Contact and rentals.
 */
export function OnWebsiteForm({
  initial,
  canEdit,
}: {
  initial: SiteSettings;
  canEdit: boolean;
}) {
  return (
    <SettingsForm
      initial={initial}
      canEdit={canEdit}
      keys={["showLeidingsboom", "contactRoles", "rentalsRoles"]}
    >
      {(f) => (
        <FormSection title="Op de website" className="border-t-0 pt-0">
          <SwitchField
            label="Toon wie aan welke afdeling leiding geeft"
            description={
              f.draft.showLeidingsboom
                ? "Op de pagina van elke afdeling staat haar leiding, met foto's en kaartjes."
                : "Uit: bezoekers zien enkel dat het nog een verrassing is. Zet het aan zodra de leiding bekend mag zijn."
            }
            isSelected={f.draft.showLeidingsboom}
            onChange={(showLeidingsboom) => f.set({ showLeidingsboom })}
          />
          <RoleChoice
            label="Bij Contact"
            value={f.draft.contactRoles}
            onChange={(contactRoles) => f.set({ contactRoles })}
            disabled={!canEdit}
          />
          <RoleChoice
            label="Bij verhuur"
            value={f.draft.rentalsRoles}
            onChange={(rentalsRoles) => f.set({ rentalsRoles })}
            disabled={!canEdit}
          />
        </FormSection>
      )}
    </SettingsForm>
  );
}

function RoleChoice({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: ("hoofdleiding" | "vb")[];
  onChange: (value: ("hoofdleiding" | "vb")[]) => void;
  disabled: boolean;
}) {
  const options = [
    ["hoofdleiding", "Hoofdleiding"],
    ["vb", "Volwassen begeleiding"],
  ] as const;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {options.map(([role, text]) => (
          <Checkbox
            key={role}
            isDisabled={disabled}
            isSelected={value.includes(role)}
            onChange={(on) =>
              onChange(
                on
                  ? (["hoofdleiding", "vb"] as const).filter(
                      (r) => r === role || value.includes(r),
                    )
                  : value.filter((r) => r !== role),
              )
            }
          >
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              {text}
            </Checkbox.Content>
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );
}
