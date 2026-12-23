"use client";

import { useState } from "react";
import { versionOf } from "~/lib/version";
import {
  Button,
  Description,
  Input,
  Label,
  Modal,
  TextArea,
  TextField,
  toast,
  type useOverlayState,
} from "@heroui/react";
import {
  saveLocation,
  type LocationInput,
} from "~/app/(app)/beheer/locaties/actions";
import { ExternalLink } from "~/components/site/external-link";
import { mapsSearch } from "~/features/calendar/occurrences";
import type { Location } from "~/server/db/schema";
import { errorToast } from "~/lib/error-toast";

/**
 * Add or edit a saved place. Used in Gegevens and straight from the event
 * editor ("Nieuwe locatie…"), so nobody has to leave the form they're in.
 */
export function LocationModal({
  state,
  location,
  initialName = "",
  onSaved,
  onDelete,
}: {
  state: ReturnType<typeof useOverlayState>;
  location: Location | null;
  initialName?: string;
  onSaved: (location: Location) => void;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState<LocationInput>(
    location
      ? {
          name: location.name,
          street: location.street,
          postalCode: location.postalCode,
          city: location.city,
          directions: location.directions,
          description: location.description,
          mapsUrl: location.mapsUrl,
        }
      : {
          name: initialName,
          street: null,
          postalCode: null,
          city: null,
          directions: null,
          description: null,
          mapsUrl: null,
        },
  );
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<LocationInput>) =>
    setDraft((d) => ({ ...d, ...patch }));
  const query = [draft.name, draft.street, draft.postalCode, draft.city]
    .filter(Boolean)
    .join(" ");

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveLocation(
        location?.id ?? null,
        draft,
        location ? versionOf(location.updatedAt) : undefined,
      );
      onSaved(saved);
      state.close();
      toast.success(`${saved.name} opgeslagen`);
    } catch (error) {
      errorToast("Opslaan van de locatie mislukt", () => void save(), error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal state={state}>
      <Modal.Backdrop variant="blur">
        <Modal.Container size="md" scroll="inside">
          <Modal.Dialog>
            {({ close }) => (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  void save();
                }}
              >
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>
                    {location ? location.name : "Nieuwe locatie"}
                  </Modal.Heading>
                </Modal.Header>
                <Modal.Body className="space-y-5">
                  <TextField
                    isRequired
                    value={draft.name}
                    onChange={(name) => set({ name })}
                  >
                    <Label>Naam</Label>
                    <Input placeholder="Sporthal Houthulst" />
                  </TextField>
                  <TextField
                    value={draft.street ?? ""}
                    onChange={(street) => set({ street })}
                  >
                    <Label>Straat en nummer</Label>
                    <Input />
                  </TextField>
                  <div className="grid grid-cols-[7rem_1fr] gap-4">
                    <TextField
                      value={draft.postalCode ?? ""}
                      onChange={(postalCode) => set({ postalCode })}
                    >
                      <Label>Postcode</Label>
                      <Input inputMode="numeric" />
                    </TextField>
                    <TextField
                      value={draft.city ?? ""}
                      onChange={(city) => set({ city })}
                    >
                      <Label>Gemeente</Label>
                      <Input />
                    </TextField>
                  </div>
                  <TextField
                    value={draft.directions ?? ""}
                    onChange={(directions) => set({ directions })}
                  >
                    <Label>Hoe vind je het?</Label>
                    <TextArea
                      rows={2}
                      placeholder="De ingang is rechts van de Carrefour."
                    />
                  </TextField>
                  <TextField
                    value={draft.description ?? ""}
                    onChange={(description) => set({ description })}
                  >
                    <Label>Beschrijving</Label>
                    <TextArea
                      rows={2}
                      placeholder="Wat is het voor plaats? Parking, toiletten, rolstoeltoegankelijk…"
                    />
                  </TextField>
                  <TextField
                    value={draft.mapsUrl ?? ""}
                    onChange={(mapsUrl) => set({ mapsUrl })}
                  >
                    <Label>Google Maps-link</Label>
                    <Input
                      type="url"
                      placeholder="Leeg: de website zoekt het adres op"
                    />
                    {query && (
                      <Description>
                        <ExternalLink href={draft.mapsUrl || mapsSearch(query)}>
                          Test de route
                        </ExternalLink>
                      </Description>
                    )}
                  </TextField>
                </Modal.Body>
                <Modal.Footer>
                  {onDelete && (
                    <Button
                      variant="danger-soft"
                      className="mr-auto"
                      onPress={onDelete}
                    >
                      Verwijderen
                    </Button>
                  )}
                  <Button variant="ghost" onPress={close}>
                    Annuleren
                  </Button>
                  <Button variant="primary" type="submit" isPending={saving}>
                    Locatie opslaan
                  </Button>
                </Modal.Footer>
              </form>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
