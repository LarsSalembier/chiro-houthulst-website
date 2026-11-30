"use client";

import { errorToast } from "~/lib/error-toast";
import { useState } from "react";
import Image from "next/image";
import {
  Button,
  Card,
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

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Intl.DateTimeFormat("nl-BE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Evenementen</h2>
        {canEdit && (
          <Button variant="primary" onPress={handleNewEvent}>
            Nieuw evenement
          </Button>
        )}
      </div>

      {events.length === 0 && (
        <Card>
          <Card.Content className="flex flex-col items-start gap-4 px-6 py-6">
            <p className="text-gray-600">
              Er staan nog geen evenementen in de kalender.
            </p>
            {canEdit && (
              <Button variant="primary" onPress={handleNewEvent}>
                Eerste evenement toevoegen
              </Button>
            )}
          </Card.Content>
        </Card>
      )}

      <div className="grid gap-4">
        {events.map((event) => (
          <Card key={event.id}>
            <Card.Header className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <p className="text-sm text-gray-600">
                  {formatDate(event.startDate)}
                  {event.endDate ? ` - ${formatDate(event.endDate)}` : ""}
                </p>
                {event.location && (
                  <p className="text-sm text-gray-600">📍 {event.location}</p>
                )}
                {event.price && (
                  <p className="text-sm text-gray-600">💰 €{event.price}</p>
                )}
                {event.canSignUp && (
                  <p className="text-sm text-green-600">✓ Inschrijven nodig</p>
                )}
                {event.facebookEventUrl && (
                  <p className="text-sm text-blue-600">
                    📘 Facebook event beschikbaar
                  </p>
                )}
              </div>
              {canEdit && (
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => handleEdit(event)}
                >
                  Bewerken
                </Button>
              )}
            </Card.Header>
          </Card>
        ))}
      </div>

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
                              Inschrijving mogelijk
                            </Checkbox.Content>
                          </Checkbox>
                        )}
                      </form.Field>

                      <form.Field name="signUpDeadline">
                        {(field) => (
                          <DDMMYYYYDateInput
                            label="Inschrijvingsdeadline"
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
                          <Label>Facebook Event URL</Label>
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
                          toast.danger("Upload mislukt", {
                            description: error.message,
                          });
                        }}
                        appearance={{
                          button:
                            "ut-ready:bg-accent ut-uploading:cursor-not-allowed rounded-r-none bg-accent px-4 py-2 text-sm font-medium text-white after:bg-accent",
                          allowedContent: "text-xs text-gray-500",
                        }}
                      />
                      {uploadedImageUrl ? (
                        <div className="mt-2">
                          <p className="mb-2 text-xs text-green-600">
                            Afbeelding geüpload!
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
