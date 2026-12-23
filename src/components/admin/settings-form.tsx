"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Description,
  FieldError,
  Input,
  Label,
  NumberField,
  TextArea,
  TextField,
  toast,
} from "@heroui/react";
import { saveSettings } from "~/app/(app)/beheer/settings-actions";
import type { SiteSettings } from "~/features/settings/schema";
import { errorToast } from "~/lib/error-toast";
import { ImageUpload } from "./image-upload";

type Keys = keyof SiteSettings;
type StringKeys = {
  [K in Keys]: SiteSettings[K] extends string ? K : never;
}[Keys];
type NumberKeys = {
  [K in Keys]: SiteSettings[K] extends number ? K : never;
}[Keys];

export type SettingsFields = {
  draft: SiteSettings;
  set: (patch: Partial<SiteSettings>) => void;
  text: (
    key: StringKeys,
    label: string,
    props?: {
      type?: string;
      placeholder?: string;
      description?: React.ReactNode;
      isRequired?: boolean;
    },
  ) => React.ReactNode;
  area: (
    key: StringKeys,
    label: string,
    props?: {
      rows?: number;
      placeholder?: string;
      description?: React.ReactNode;
    },
  ) => React.ReactNode;
  euro: (key: NumberKeys, label: string) => React.ReactNode;
  photo: (
    key: StringKeys,
    altKey: StringKeys,
    label: string,
  ) => React.ReactNode;
  canEdit: boolean;
};

/**
 * One beheer page's worth of site settings: fields bound to a draft, and a
 * save bar that only shows when something changed. Saves only these fields.
 */
export function SettingsForm({
  initial,
  keys,
  canEdit,
  children,
}: {
  initial: SiteSettings;
  /** The fields this page edits (only these are saved). */
  keys: Keys[];
  canEdit: boolean;
  children: (fields: SettingsFields) => React.ReactNode;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const dirty = keys.some((k) => draft[k] !== saved[k]);

  const set = (patch: Partial<SiteSettings>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(patch)) delete next[key];
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const patch = Object.fromEntries(
        keys.map((k) => [k, draft[k]]),
      ) as Partial<SiteSettings>;
      // What these fields were when opened, to catch someone else's save.
      const base = Object.fromEntries(
        keys.map((k) => [k, saved[k]]),
      ) as Partial<SiteSettings>;
      const result = await saveSettings(patch, base);
      if (!result.ok) {
        setErrors(result.errors);
        toast.danger("Nog niet opgeslagen", {
          description: "Kijk de velden in het rood even na.",
        });
        return;
      }
      setSaved(draft);
      toast.success("Opgeslagen", {
        description: "De website toont het meteen.",
      });
      router.refresh();
    } catch (error) {
      errorToast("Opslaan mislukt", () => void save(), error);
    } finally {
      setSaving(false);
    }
  };

  const fields: SettingsFields = {
    draft,
    set,
    canEdit,
    text: (key, label, props = {}) => (
      <TextField
        value={draft[key]}
        onChange={(value) => set({ [key]: value })}
        isInvalid={Boolean(errors[key])}
        isDisabled={!canEdit}
        isRequired={props.isRequired}
      >
        <Label>{label}</Label>
        <Input type={props.type} placeholder={props.placeholder} />
        {props.description && <Description>{props.description}</Description>}
        {errors[key] && <FieldError>{errors[key]}</FieldError>}
      </TextField>
    ),
    area: (key, label, props = {}) => (
      <TextField
        value={draft[key]}
        onChange={(value) => set({ [key]: value })}
        isInvalid={Boolean(errors[key])}
        isDisabled={!canEdit}
      >
        <Label>{label}</Label>
        <TextArea rows={props.rows ?? 3} placeholder={props.placeholder} />
        {props.description && <Description>{props.description}</Description>}
        {errors[key] && <FieldError>{errors[key]}</FieldError>}
      </TextField>
    ),
    euro: (key, label) => (
      <NumberField
        value={draft[key]}
        onChange={(value) => set({ [key]: Number.isFinite(value) ? value : 0 })}
        minValue={0}
        formatOptions={{ style: "currency", currency: "EUR" }}
        isDisabled={!canEdit}
      >
        <Label>{label}</Label>
        <NumberField.Group>
          <NumberField.Input />
        </NumberField.Group>
      </NumberField>
    ),
    photo: (key, altKey, label) => (
      <div className="space-y-3">
        <ImageUpload
          label={label}
          value={draft[key] || null}
          onChange={(url) => url && set({ [key]: url })}
          removable={false}
        />
        <TextField
          value={draft[altKey]}
          onChange={(value) => set({ [altKey]: value })}
          isDisabled={!canEdit}
        >
          <Label>Wat staat erop?</Label>
          <Input placeholder="Leden spelen een spel op het grasveld" />
          <Description>
            Voor wie de foto niet kan zien, en voor Google.
          </Description>
        </TextField>
      </div>
    ),
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="pb-24"
    >
      {children(fields)}
      {canEdit && dirty && (
        <div className="border-ink/10 bg-paper/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur lg:left-[14.5rem]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12">
            <span className="text-ink-soft hidden text-sm sm:inline">
              Niet opgeslagen wijzigingen
            </span>
            <div className="ml-auto flex gap-2">
              <Button
                variant="ghost"
                onPress={() => {
                  setDraft(saved);
                  setErrors({});
                }}
              >
                Ongedaan maken
              </Button>
              <Button type="submit" variant="primary" isPending={saving}>
                Opslaan
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
