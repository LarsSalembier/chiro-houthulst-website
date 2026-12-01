"use client";

import { errorToast } from "~/lib/error-toast";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import {
  formatEventDate,
  formatLocation,
  formatPrice,
  isPastEvent,
} from "~/features/calendar/format";
import { useState } from "react";
import Image from "next/image";
import {
  Button,
  Checkbox,
  Input,
  Label,
  Modal,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import { createEvent, updateEvent, deleteEvent } from "./actions";
import DDMMYYYYDateInput from "~/components/ui/dd-mm-yyyy-date-input";
import { UploadButton } from "~/lib/uploadthing";

type AdminEvent = {
  id: number;
  title: string;
  startDate: Date;
  endDate: Date | null;
  location: string | null;
  coverImageUrl: string | null;
  facebookEventUrl: string | null;
  price: number | null;
  canSignUp: boolean;
  signUpDeadline: Date | null;
  createdAt: Date;
  updatedAt: Date | null;
};

interface CalendarAdminClientProps {
  initialEvents: AdminEvent[];
  canEdit: boolean;
}

export default function CalendarAdminClient({
  initialEvents,
  canEdit,
}: CalendarAdminClientProps) {
  const [events, setEvents] = useState<AdminEvent[]>(initialEvents);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEvent | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const modal = useOverlayState();

  const form = useForm({
    defaultValues: {
      title: "",
      startDate: undefined as Date | undefined,
      endDate: undefined as Date | undefined,
      location: "",
      coverImageUrl: "",
      facebookEventUrl: "",
      price: undefined as number | undefined,
      canSignUp: false,
      signUpDeadline: undefined as Date | undefined,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      try {
        const eventData = {
          title: value.title,
          startDate: value.startDate!,
          endDate: value.endDate,
          location: value.location || undefined,
          facebookEventUrl: value.facebookEventUrl || undefined,
          price: value.price ?? undefined,
          canSignUp: value.canSignUp,
          signUpDeadline: value.signUpDeadline,
          coverImageUrl: uploadedImageUrl || value.coverImageUrl || undefined,
        };

        const wasEditing = editingEvent !== null;
        if (editingEvent) {
          const updatedEvent = await updateEvent(editingEvent.id, eventData);
          setEvents((prev) =>
            prev.map((e) =>
              e.id === editingEvent.id ? (updatedEvent as AdminEvent) : e,
            ),
          );
        } else {
          const newEvent = await createEvent(eventData);
          setEvents((prev) => [...prev, newEvent as AdminEvent]);
        }

        form.reset();
        setEditingEvent(null);
        setUploadedImageUrl("");
        modal.close();
        toast.success("Succes", {
          description: wasEditing
            ? "Evenement bijgewerkt"
            : "Evenement aangemaakt",
        });
      } catch {
        errorToast("Opslaan van evenement mislukt", () => form.handleSubmit());
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleEdit = (event: AdminEvent) => {
    setEditingEvent(event);
    setUploadedImageUrl("");
    form.setFieldValue("title", event.title);
    form.setFieldValue("startDate", event.startDate);
    form.setFieldValue("endDate", event.endDate ?? undefined);
    form.setFieldValue("location", event.location ?? "");
    form.setFieldValue("coverImageUrl", event.coverImageUrl ?? "");
    form.setFieldValue("facebookEventUrl", event.facebookEventUrl ?? "");
    form.setFieldValue("price", event.price ?? undefined);
    form.setFieldValue("canSignUp", event.canSignUp);
    form.setFieldValue("signUpDeadline", event.signUpDeadline ?? undefined);
    modal.open();
  };

  const deleteWithRetry = async (id: number) => {
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("Succes", {
        description: "Evenement verwijderd",
      });
    } catch {
      errorToast("Verwijderen van evenement mislukt", () =>
        deleteWithRetry(id),
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Ben je zeker dat je dit evenement wilt verwijderen?")) {
      await deleteWithRetry(id);
    }
  };

  const handleNewEvent = () => {
    setEditingEvent(null);
    setUploadedImageUrl("");
    form.reset();
    modal.open();
  };

  const isPast = (event: AdminEvent) =>
    isPastEvent(event.startDate, event.endDate);
  const byDate = (a: AdminEvent, b: AdminEvent) =>
    a.startDate.getTime() - b.startDate.getTime();
  const upcoming = events.filter((e) => !isPast(e)).sort(byDate);
  const past = events.filter(isPast).sort((a, b) => byDate(b, a));

  const renderTable = (rows: AdminEvent[]) => (
    <div className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full table-fixed text-left">
        <thead className="text-ink-soft border-ink/10 border-b text-sm">
          <tr>
            <th className="py-3 pr-4 pl-5 font-normal sm:pl-0">Activiteit</th>
            <th className="hidden w-[24%] py-3 pr-4 font-normal md:table-cell">
              Waar
            </th>
            <th className="w-28 py-3 pr-4 text-right font-normal">Prijs</th>
            <th className="hidden w-32 py-3 pr-4 font-normal md:table-cell">
              Inschrijven
            </th>
            <th className="w-28 py-3 pr-5 sm:pr-0">
              <span className="sr-only">Acties</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-ink/10 divide-y">
          {rows.map((event) => (
            <tr key={event.id} className="align-baseline">
              <td className="py-4 pr-4 pl-5 sm:pl-0">
                <span className="font-medium">{event.title}</span>
                <span className="text-ink-soft mt-1 block text-sm">
                  {formatEventDate(event.startDate, event.endDate, {
                    withYear: true,
                  })}
                </span>
                <span className="text-ink-soft mt-1 block text-sm md:hidden">
                  {formatLocation(event.location)}
                </span>
              </td>
              <td className="text-ink-soft hidden py-4 pr-4 md:table-cell">
                {formatLocation(event.location)}
              </td>
              <td className="py-4 pr-4 text-right tabular-nums">
                {formatPrice(event.price)}
              </td>
              <td className="text-ink-soft hidden py-4 pr-4 md:table-cell">
                {event.canSignUp ? "Verplicht" : "Niet nodig"}
              </td>
              <td className="py-4 pr-5 text-right sm:pr-0">
                {canEdit && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => handleEdit(event)}
                  >
                    Bewerken
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <AdminSectionHeader
        title="Gepland"
        action={
          canEdit && (
            <Button variant="primary" onPress={handleNewEvent}>
              Nieuw evenement
            </Button>
          )
        }
      />
      {upcoming.length > 0 ? (
        renderTable(upcoming)
      ) : (
        <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
          <p className="text-ink-soft">
            Er staan geen komende activiteiten in de kalender.
          </p>
          {canEdit && (
            <Button variant="primary" onPress={handleNewEvent}>
              Activiteit toevoegen
            </Button>
          )}
        </div>
      )}

      {past.length > 0 && (
        <>
          <AdminSectionHeader title="Voorbij" />
          {renderTable(past)}
        </>
      )}

      <Modal state={modal}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="lg" scroll="inside">
            <Modal.Dialog>
              {({ close }) => (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void form.handleSubmit();
                  }}
                >
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>
                      {editingEvent ? "Evenement bewerken" : "Nieuw evenement"}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body className="space-y-4">
                    <form.Field name="title">
                      {(field) => (
                        <TextField
                          isRequired
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Titel</Label>
                          <Input placeholder="Naam van het evenement" />
                        </TextField>
                      )}
                    </form.Field>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <form.Field name="startDate">
                        {(field) => (
                          <DDMMYYYYDateInput
                            label="Startdatum"
                            value={field.state.value}
                            onChange={field.handleChange}
                            isRequired
                          />
                        )}
                      </form.Field>

                      <form.Field name="endDate">
                        {(field) => (
                          <DDMMYYYYDateInput
                            label="Einddatum"
                            value={field.state.value}
                            onChange={field.handleChange}
                          />
                        )}
                      </form.Field>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <form.Field name="location">
                        {(field) => (
                          <TextField
                            value={field.state.value}
                            onChange={field.handleChange}
                          >
                            <Label>Locatie</Label>
                            <Input placeholder="Waar vindt het evenement plaats?" />
                          </TextField>
                        )}
                      </form.Field>

                      <form.Field name="price">
                        {(field) => (
                          <TextField
                            type="number"
                            value={field.state.value?.toString() ?? ""}
                            onChange={(value) =>
                              field.handleChange(
                                value ? parseFloat(value) : undefined,
                              )
                            }
                          >
                            <Label>Prijs (€)</Label>
                            <Input step="0.01" placeholder="0.00" />
                          </TextField>
                        )}
                      </form.Field>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <form.Field name="canSignUp">
                        {(field) => (
                          <Checkbox
                            isSelected={field.state.value}
                            onChange={field.handleChange}
                          >
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                              Inschrijven is verplicht
                            </Checkbox.Content>
                          </Checkbox>
                        )}
                      </form.Field>

                      <form.Field name="signUpDeadline">
                        {(field) => (
                          <DDMMYYYYDateInput
                            label="Inschrijven ten laatste op"
                            value={field.state.value}
                            onChange={field.handleChange}
                          />
                        )}
                      </form.Field>
                    </div>

                    <form.Field name="facebookEventUrl">
                      {(field) => (
                        <TextField
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Link naar het Facebook-evenement</Label>
                          <Input placeholder="https://facebook.com/events/..." />
                        </TextField>
                      )}
                    </form.Field>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Coverafbeelding</p>
                      <UploadButton
                        endpoint="imageUploader"
                        onClientUploadComplete={(res) => {
                          const file = res?.[0];
                          if (file) {
                            const url = file.ufsUrl;
                            setUploadedImageUrl(url);
                            form.setFieldValue("coverImageUrl", url);
                          }
                        }}
                        onUploadError={(error) => {
                          console.error(error);
                          toast.danger("Upload mislukt", {
                            description:
                              "Probeer het opnieuw, of kies een kleinere foto.",
                          });
                        }}
                        appearance={{
                          container: "items-start",
                          button:
                            "bg-bordeaux! text-paper! h-10! w-auto! rounded-full! px-5! text-sm! font-semibold! after:bg-bordeaux-deep!",
                          allowedContent: "text-xs text-ink-soft",
                        }}
                        content={{
                          button: ({ isUploading }) =>
                            isUploading ? "Bezig met uploaden…" : "Foto kiezen",
                          allowedContent: "Een foto tot 4 MB",
                        }}
                      />
                      {uploadedImageUrl ? (
                        <div className="mt-2">
                          <p className="text-ink-soft mb-2 text-xs">
                            Afbeelding geüpload.
                          </p>
                          <Image
                            src={uploadedImageUrl}
                            alt="Preview"
                            width={200}
                            height={150}
                            className="rounded border"
                          />
                        </div>
                      ) : null}
                    </div>
                  </Modal.Body>
                  <Modal.Footer>
                    {editingEvent && (
                      <Button
                        variant="danger-soft"
                        className="mr-auto"
                        onPress={() => {
                          const id = editingEvent.id;
                          close();
                          void handleDelete(id);
                        }}
                      >
                        Verwijderen
                      </Button>
                    )}
                    <Button variant="ghost" onPress={close}>
                      Annuleren
                    </Button>
                    <Button
                      variant="primary"
                      type="submit"
                      isPending={isSubmitting}
                    >
                      {editingEvent
                        ? "Evenement opslaan"
                        : "Evenement toevoegen"}
                    </Button>
                  </Modal.Footer>
                </form>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
