"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Description,
  Input,
  Label,
  TextField,
  toast,
} from "@heroui/react";
import { FormSection } from "~/components/admin/fields";
import { ImageUpload } from "~/components/admin/image-upload";
import { ProfileFields } from "~/components/admin/profile-fields";
import { errorToast } from "~/lib/error-toast";
import { saveOwnProfile, type ProfileInput } from "../leiding/actions";

export function ProfileForm({ initial }: { initial: ProfileInput }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<ProfileInput>) =>
    setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      await saveOwnProfile(draft);
      toast.success("Opgeslagen");
      router.refresh();
    } catch (error) {
      errorToast("Opslaan mislukt", () => void save(), error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <FormSection title="Contact" className="border-t-0 pt-0">
        <TextField
          isRequired
          value={draft.name}
          onChange={(name) => set({ name })}
        >
          <Label>Naam</Label>
          <Input />
        </TextField>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            value={draft.phone ?? ""}
            onChange={(phone) => set({ phone })}
          >
            <Label>Telefoon</Label>
            <Input type="tel" />
          </TextField>
          <TextField
            value={draft.email ?? ""}
            onChange={(email) => set({ email })}
          >
            <Label>E-mail</Label>
            <Input type="email" />
          </TextField>
        </div>
        <TextField value={draft.note ?? ""} onChange={(note) => set({ note })}>
          <Label>Opmerking</Label>
          <Input placeholder="Bel liefst na 18u" />
          <Description>
            Staat onder je naam bij Contact, als je daar staat.
          </Description>
        </TextField>
      </FormSection>
      <FormSection title="Foto">
        <ImageUpload
          label="Foto"
          aspect={4 / 5}
          value={draft.photoUrl ?? null}
          onChange={(photoUrl) => set({ photoUrl })}
        />
      </FormSection>
      <FormSection
        title="Kaartje"
        description="Staat bij je afdeling op de website, zodat ouders weten wie je bent."
      >
        <ProfileFields value={draft} onChange={set} />
      </FormSection>
      <div className="max-w-3xl">
        <Button type="submit" variant="primary" isPending={saving}>
          Opslaan
        </Button>
      </div>
    </form>
  );
}
