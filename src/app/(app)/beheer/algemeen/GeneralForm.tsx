"use client";

import { useEffect, useState } from "react";
import { Button, toast } from "@heroui/react";
import { ColorChoice } from "~/components/admin/color-choice";
import { AFDELINGEN } from "~/features/age-groups/chiro";
import {
  BRAND_COLOR,
  contrastWithWhite,
  previewBrandColor,
} from "~/features/settings/brand";
import { LocationSelect } from "~/components/admin/location-select";
import { FormSection } from "~/components/admin/fields";
import { SettingsForm } from "~/components/admin/settings-form";
import type { SiteSettings } from "~/features/settings/schema";
import type { Location } from "~/server/db/schema";
import { errorToast } from "~/lib/error-toast";
import { setHomeLocation } from "../settings-actions";

export function GeneralForm({
  initial,
  places,
  canEdit,
}: {
  initial: SiteSettings;
  places: Location[];
  canEdit: boolean;
}) {
  const [homeId, setHomeId] = useState(
    places.find((p) => p.isHome)?.id ?? null,
  );

  const chooseHome = async (id: number) => {
    const previous = homeId;
    setHomeId(id);
    try {
      await setHomeLocation(id);
      toast.success("Adres aangepast");
    } catch (error) {
      setHomeId(previous);
      errorToast("Aanpassen mislukt", () => void chooseHome(id), error);
    }
  };

  return (
    <SettingsForm
      initial={initial}
      canEdit={canEdit}
      keys={["email", "phone", "facebookUrl", "instagramUrl", "brandColor"]}
    >
      {(f) => (
        <>
          <FormSection
            title="Adres"
            description="Staat onderaan elke pagina en bij Contact."
            className="border-t-0 pt-0"
          >
            <div className="max-w-md">
              <LocationSelect
                label="Adres van de Chiro"
                value={homeId}
                onChange={(id) => id && void chooseHome(id)}
                isDisabled={!canEdit}
              />
            </div>
          </FormSection>
          <FormSection title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              {f.text("email", "E-mailadres", {
                type: "email",
                isRequired: true,
              })}
              {f.text("phone", "Telefoonnummer", {
                type: "tel",
                description:
                  "Optioneel. Anders staan enkel de contactpersonen er.",
              })}
            </div>
          </FormSection>
          <FormSection
            title="Huisstijl"
            description="De kleur van knoppen, links en de kampband, op de hele website."
          >
            <BrandColorField
              value={f.draft.brandColor}
              onChange={(brandColor) => f.set({ brandColor })}
            />
          </FormSection>
          <FormSection title="Socials">
            <div className="grid gap-4 sm:grid-cols-2">
              {f.text("facebookUrl", "Facebookpagina", { type: "url" })}
              {f.text("instagramUrl", "Instagram", { type: "url" })}
            </div>
          </FormSection>
        </>
      )}
    </SettingsForm>
  );
}

/** The theme colour, with a live sample and a warning when text gets hard to read. */
function BrandColorField({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  const readable = contrastWithWhite(value) >= 4.5;
  // The whole page shows the colour while choosing, not just the sample.
  useEffect(() => previewBrandColor(value), [value]);
  const suggestions = [
    BRAND_COLOR,
    ...AFDELINGEN.flatMap((a) => (a.color ? [a.color] : [])),
  ];
  return (
    <div className="space-y-4">
      <ColorChoice
        label="Themakleur"
        value={value}
        onChange={(color) => onChange(color ?? BRAND_COLOR)}
        used={[...new Set(suggestions)]}
        usedLabel="Bordeaux en de Chiro-kleuren"
        clearable={false}
      />
      <div className="flex flex-wrap items-center gap-3">
        <span
          className="inline-flex min-h-11 items-center rounded-full px-5 font-semibold text-white"
          style={{ backgroundColor: value }}
        >
          Kom eens proberen
        </span>
        <span className="font-medium underline" style={{ color: value }}>
          Een link
        </span>
        {value !== BRAND_COLOR && (
          <Button
            size="sm"
            variant="ghost"
            onPress={() => onChange(BRAND_COLOR)}
          >
            Terug naar bordeaux
          </Button>
        )}
      </div>
      {!readable && (
        <p className="text-danger text-sm">
          Witte tekst is moeilijk te lezen op deze kleur. Kies een donkerdere
          tint.
        </p>
      )}
    </div>
  );
}
