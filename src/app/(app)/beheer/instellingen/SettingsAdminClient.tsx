"use client";

import { errorToast } from "~/lib/error-toast";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import { useState } from "react";
import {
  Button,
  Input,
  Label,
  Modal,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import {
  createMainLeader,
  updateMainLeader,
  deleteMainLeader,
  createVB,
  updateVB,
  deleteVB,
} from "~/app/contacts/actions";

type MainLeader = {
  id: number;
  name: string;
  phone: string;
  order: number;
  createdAt: Date;
  updatedAt: Date | null;
};

type VB = {
  id: number;
  name: string;
  phone: string;
  order: number;
  createdAt: Date;
  updatedAt: Date | null;
};

interface SettingsAdminClientProps {
  initialMainLeaders: MainLeader[];
  initialVBs: VB[];
  canEdit: boolean;
}

export default function SettingsAdminClient({
  initialMainLeaders,
  initialVBs,
  canEdit,
}: SettingsAdminClientProps) {
  const [mainLeaders, setMainLeaders] =
    useState<MainLeader[]>(initialMainLeaders);
  const [vbs, setVBs] = useState<VB[]>(initialVBs);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingItem, setEditingItem] = useState<{
    type: "mainLeader" | "vb";
    item: MainLeader | VB | null;
  } | null>(null);
  const modal = useOverlayState();

  const form = useForm({
    defaultValues: {
      name: "",
      phone: "",
      order: 0,
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      try {
        if (editingItem?.type === "mainLeader") {
          if (editingItem.item && "id" in editingItem.item) {
            const updated = await updateMainLeader(editingItem.item.id, {
              name: value.name,
              phone: value.phone,
              order: value.order,
            });
            setMainLeaders((prev) =>
              prev
                .map((l) => (l.id === editingItem.item!.id ? updated : l))
                .filter((l): l is MainLeader => l !== undefined),
            );
          } else {
            const newLeader = await createMainLeader({
              name: value.name,
              phone: value.phone,
              order: value.order,
            });
            setMainLeaders((prev) =>
              [...prev, newLeader].filter(
                (l): l is MainLeader => l !== undefined,
              ),
            );
          }
          modal.close();
          form.reset();
          toast.success("Succes", {
            description: "Hoofdleiding opgeslagen",
          });
        } else if (editingItem?.type === "vb") {
          if (editingItem.item && "id" in editingItem.item) {
            const updated = await updateVB(editingItem.item.id, {
              name: value.name,
              phone: value.phone,
              order: value.order,
            });
            setVBs((prev) =>
              prev
                .map((v) => (v.id === editingItem.item!.id ? updated : v))
                .filter((v): v is VB => v !== undefined),
            );
          } else {
            const newVB = await createVB({
              name: value.name,
              phone: value.phone,
              order: value.order,
            });
            setVBs((prev) =>
              [...prev, newVB].filter((v): v is VB => v !== undefined),
            );
          }
          modal.close();
          form.reset();
          toast.success("Succes", {
            description: "VB opgeslagen",
          });
        }
      } catch {
        errorToast("Opslaan mislukt", () => form.handleSubmit());
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleEdit = (type: "mainLeader" | "vb", item: MainLeader | VB) => {
    setEditingItem({ type, item });
    form.setFieldValue("name", item.name ?? "");
    form.setFieldValue("phone", item.phone ?? "");
    form.setFieldValue("order", item.order ?? 0);
    modal.open();
  };

  const handleNew = (type: "mainLeader" | "vb") => {
    setEditingItem({ type, item: null });
    form.reset();
    modal.open();
  };

  const deleteWithRetry = async (type: "mainLeader" | "vb", id: number) => {
    try {
      if (type === "mainLeader") {
        await deleteMainLeader(id);
        setMainLeaders((prev) => prev.filter((l) => l.id !== id));
      } else {
        await deleteVB(id);
        setVBs((prev) => prev.filter((v) => v.id !== id));
      }
      toast.success("Succes", {
        description: "Item verwijderd",
      });
    } catch {
      errorToast("Verwijderen mislukt", () => deleteWithRetry(type, id));
    }
  };

  const handleDelete = async (type: "mainLeader" | "vb", id: number) => {
    if (confirm("Ben je zeker dat je dit item wilt verwijderen?")) {
      await deleteWithRetry(type, id);
    }
  };

  const heading =
    editingItem?.type === "mainLeader"
      ? editingItem.item && "id" in editingItem.item
        ? "Hoofdleiding bewerken"
        : "Nieuwe hoofdleiding"
      : editingItem?.item && "id" in editingItem.item
        ? "VB bewerken"
        : "Nieuwe VB";

  const renderList = (
    type: "mainLeader" | "vb",
    people: (MainLeader | VB)[],
    emptyText: string,
    addLabel: string,
  ) =>
    people.length === 0 ? (
      <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
        <p className="text-ink-soft">{emptyText}</p>
        {canEdit && (
          <Button variant="primary" onPress={() => handleNew(type)}>
            {addLabel}
          </Button>
        )}
      </div>
    ) : (
      <ul className="divide-ink/10 border-ink/10 divide-y border-y">
        {people.map((person) => (
          <li
            key={person.id}
            className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_12rem_auto]"
          >
            <span className="font-medium">{person.name}</span>
            <span className="text-ink-soft col-start-1 tabular-nums sm:col-start-auto">
              {person.phone}
            </span>
            {canEdit && (
              <span className="col-start-2 row-span-2 row-start-1 self-center sm:col-start-auto sm:row-span-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => handleEdit(type, person)}
                >
                  Bewerken
                </Button>
              </span>
            )}
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <AdminSectionHeader
        title="Hoofdleiding"
        action={
          canEdit && (
            <Button variant="primary" onPress={() => handleNew("mainLeader")}>
              Hoofdleiding toevoegen
            </Button>
          )
        }
      />
      {renderList(
        "mainLeader",
        mainLeaders,
        "Er staat nog geen hoofdleiding op de website.",
        "Hoofdleiding toevoegen",
      )}

      <AdminSectionHeader
        title="Volwassen begeleiding"
        action={
          canEdit && (
            <Button variant="primary" onPress={() => handleNew("vb")}>
              Begeleider toevoegen
            </Button>
          )
        }
      />
      {renderList(
        "vb",
        vbs,
        "Er staat nog geen volwassen begeleider op de website.",
        "Begeleider toevoegen",
      )}

      <Modal state={modal}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="md">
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
                    <Modal.Heading>{heading}</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body className="space-y-4">
                    <form.Field name="name">
                      {(field) => (
                        <TextField
                          isRequired
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Naam</Label>
                          <Input placeholder="Naam van de persoon" />
                        </TextField>
                      )}
                    </form.Field>

                    <form.Field name="phone">
                      {(field) => (
                        <TextField
                          isRequired
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Telefoon</Label>
                          <Input placeholder="Telefoonnummer" />
                        </TextField>
                      )}
                    </form.Field>

                    <form.Field name="order">
                      {(field) => (
                        <TextField
                          type="number"
                          value={field.state.value?.toString() ?? ""}
                          onChange={(value) =>
                            field.handleChange(parseInt(value, 10) || 0)
                          }
                        >
                          <Label>Volgorde</Label>
                          <Input placeholder="0" />
                        </TextField>
                      )}
                    </form.Field>
                  </Modal.Body>
                  <Modal.Footer>
                    {editingItem?.item && "id" in editingItem.item && (
                      <Button
                        variant="danger-soft"
                        className="mr-auto"
                        onPress={() => {
                          const { type, item } = editingItem;
                          close();
                          if (item && "id" in item)
                            void handleDelete(type, item.id);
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
                      {editingItem?.item && "id" in editingItem.item
                        ? "Contact opslaan"
                        : "Contact toevoegen"}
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
