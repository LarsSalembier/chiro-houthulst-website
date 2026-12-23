"use client";

import { useState } from "react";
import {
  Button,
  Description,
  Label,
  ListBox,
  Modal,
  Select,
  toast,
  useOverlayState,
} from "@heroui/react";
import { deleteLocation } from "~/app/(app)/beheer/locaties/actions";
import { placeOf } from "~/features/calendar/occurrences";
import type { Location } from "~/server/db/schema";
import { errorToast } from "~/lib/error-toast";
import { LocationModal } from "./location-modal";
import { useLocations } from "./locations-context";

const NEW = "__nieuw";
const MANAGE = "__beheren";

/**
 * Pick a saved place. The list is managed right here: "Nieuwe locatie…"
 * and "Locaties beheren…" sit at the bottom of the dropdown.
 */
export function LocationSelect({
  value,
  onChange,
  label = "Locatie",
  placeholder = "Kies een locatie",
  description,
  isDisabled,
  clearable = false,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
  label?: string;
  placeholder?: string;
  description?: React.ReactNode;
  isDisabled?: boolean;
  clearable?: boolean;
}) {
  const { locations, upsert, remove } = useLocations();
  const editor = useOverlayState();
  const manager = useOverlayState();
  const [editing, setEditing] = useState<Location | null>(null);
  const [opens, setOpens] = useState(0);
  const picked = locations.find((l) => l.id === value);
  const place = picked ? placeOf(picked, null) : null;

  const edit = (location: Location | null) => {
    setEditing(location);
    setOpens((n) => n + 1);
    editor.open();
  };

  const del = async (location: Location) => {
    if (location.isHome) {
      toast.danger("Dit is het adres van de Chiro", {
        description: "Kies eerst een ander adres bij Algemeen.",
      });
      return;
    }
    if (
      !confirm(
        `${location.name} verwijderen? Activiteiten op deze plaats krijgen “Locatie volgt”.`,
      )
    ) {
      return;
    }
    try {
      await deleteLocation(location.id);
      remove(location.id);
      if (value === location.id) onChange(null);
    } catch (error) {
      errorToast("Verwijderen mislukt", () => void del(location), error);
    }
  };

  return (
    <>
      <Select
        value={value === null ? null : String(value)}
        onChange={(key) => {
          if (key === NEW) return edit(null);
          if (key === MANAGE) return manager.open();
          onChange(key === null ? null : Number(key));
        }}
        placeholder={placeholder}
        isDisabled={isDisabled}
      >
        <Label>{label}</Label>
        <Select.Trigger>
          <Select.Value />
          {clearable && <Select.ClearButton />}
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            <>
              {locations.map((l) => (
                <ListBox.Item key={l.id} id={String(l.id)} textValue={l.name}>
                  <div>
                    <span className="block">{l.name}</span>
                    {(l.street || l.city) && (
                      <span className="text-ink-soft block text-xs">
                        {[l.street, l.city].filter(Boolean).join(", ")}
                      </span>
                    )}
                  </div>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
              <ListBox.Item id={NEW} textValue="Nieuwe locatie">
                <span className="text-bordeaux font-medium">
                  + Nieuwe locatie…
                </span>
              </ListBox.Item>
              <ListBox.Item id={MANAGE} textValue="Locaties beheren">
                <span className="text-ink-soft">Locaties beheren…</span>
              </ListBox.Item>
            </>
          </ListBox>
        </Select.Popover>
        {(description ?? place) && (
          <Description>
            {description ??
              ([place?.address, place?.directions].filter(Boolean).join(". ") ||
                "Deze locatie heeft nog geen adres.")}
          </Description>
        )}
      </Select>

      <LocationModal
        key={opens}
        state={editor}
        location={editing}
        onSaved={(saved) => {
          upsert(saved);
          if (!editing) onChange(saved.id);
        }}
        onDelete={
          editing && !editing.isHome
            ? () => void del(editing).then(editor.close)
            : undefined
        }
      />

      <Modal state={manager}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="md" scroll="inside">
            <Modal.Dialog>
              {({ close }) => (
                <>
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>Locaties</Modal.Heading>
                    <p className="text-ink-soft text-sm">
                      Plaatsen waar we vaker iets doen. Eenmalige adressen typ
                      je gewoon bij de activiteit.
                    </p>
                  </Modal.Header>
                  <Modal.Body>
                    <ul className="divide-ink/10 border-ink/10 divide-y border-y">
                      {locations.map((l) => (
                        <li
                          key={l.id}
                          className="flex items-center gap-3 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">
                              {l.name}
                              {l.isHome && (
                                <span className="text-bordeaux ml-2 text-xs font-medium">
                                  Adres van de Chiro
                                </span>
                              )}
                            </p>
                            <p className="text-ink-soft truncate text-sm">
                              {placeOf(l, null)?.address ?? "Geen adres"}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onPress={() => edit(l)}
                          >
                            Bewerken
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button
                      variant="ghost"
                      className="mr-auto"
                      onPress={() => edit(null)}
                    >
                      + Nieuwe locatie
                    </Button>
                    <Button variant="primary" onPress={close}>
                      Klaar
                    </Button>
                  </Modal.Footer>
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
