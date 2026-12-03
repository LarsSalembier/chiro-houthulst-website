"use client";

import {
  Description,
  Input,
  Label,
  NumberField,
  TextArea,
  TextField,
} from "@heroui/react";
import { chirojaar } from "~/features/age-groups/chiro";
import { today } from "~/features/calendar/time";
import { nthYear } from "~/features/people/profile";

export type ProfileDraft = {
  birthYear?: number | null;
  chiroSince?: number | null;
  roleSince?: number | null;
  study?: string | null;
  favoriteAdventure?: string | null;
  favoriteSong?: string | null;
  funFact?: string | null;
};

/**
 * The kaartje of a leiding: asked the way people know it ("hoe oud",
 * "hoeveelste jaar"), stored as years so it counts on by itself.
 */
export function ProfileFields({
  value,
  onChange,
  roleLabel,
}: {
  value: ProfileDraft;
  onChange: (patch: ProfileDraft) => void;
  /** "Hoofdleiding": also ask since when they have this function. */
  roleLabel?: string;
}) {
  const year = chirojaar(today());
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <YearCount
          label="Leeftijd"
          value={value.birthYear ? year - value.birthYear : null}
          onChange={(n) =>
            onChange({ birthYear: n === null ? null : year - n })
          }
        />
        <YearCount
          label="Hoeveelste jaar Chiro"
          value={value.chiroSince ? nthYear(value.chiroSince, year) : null}
          onChange={(n) =>
            onChange({ chiroSince: n === null ? null : year - n + 1 })
          }
        />
        {roleLabel && (
          <YearCount
            label={`Hoeveelste jaar ${roleLabel.toLowerCase()}`}
            value={value.roleSince ? nthYear(value.roleSince, year) : null}
            onChange={(n) =>
              onChange({ roleSince: n === null ? null : year - n + 1 })
            }
          />
        )}
      </div>
      <p className="text-ink-soft -mt-2 text-sm">
        Telt elk Chirojaar vanzelf verder.
      </p>
      <TextField
        value={value.study ?? ""}
        onChange={(study) => onChange({ study })}
      >
        <Label>Studie of werk</Label>
        <Input placeholder="Ergotherapie" />
      </TextField>
      <TextField
        value={value.favoriteAdventure ?? ""}
        onChange={(favoriteAdventure) => onChange({ favoriteAdventure })}
      >
        <Label>Leukste Chiro-avontuur</Label>
        <Input placeholder="De 2-daagse als aspi" />
      </TextField>
      <TextField
        value={value.favoriteSong ?? ""}
        onChange={(favoriteSong) => onChange({ favoriteSong })}
      >
        <Label>Favoriete Chirolied</Label>
        <Input placeholder="Kamperen" />
      </TextField>
      <TextField
        value={value.funFact ?? ""}
        onChange={(funFact) => onChange({ funFact })}
      >
        <Label>Weetje over jezelf</Label>
        <TextArea rows={2} />
        <Description>Leeg laten mag: dan staat het er niet.</Description>
      </TextField>
    </div>
  );
}

function YearCount({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (n: number | null) => void;
}) {
  return (
    <NumberField
      value={value ?? Number.NaN}
      onChange={(n) => onChange(Number.isFinite(n) && n > 0 ? n : null)}
      minValue={1}
      maxValue={99}
      formatOptions={{ useGrouping: false }}
    >
      <Label>{label}</Label>
      <NumberField.Group>
        <NumberField.Input />
      </NumberField.Group>
    </NumberField>
  );
}
