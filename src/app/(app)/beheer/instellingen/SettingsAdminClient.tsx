"use client";

import { errorToast } from "~/lib/error-toast";
import { useState } from "react";
import {
  Button,
  Card,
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

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Hoofdleiding</h2>
          {canEdit && (
            <Button variant="primary" onPress={() => handleNew("mainLeader")}>
              Nieuwe Hoofdleiding
            </Button>
          )}
        </div>

        {mainLeaders.length === 0 && (
          <Card>
            <Card.Content className="flex flex-col items-start gap-4 px-6 py-6">
              <p className="text-gray-600">
                Er staat nog geen hoofdleiding op de website.
              </p>
              {canEdit && (
                <Button
                  variant="primary"
                  onPress={() => handleNew("mainLeader")}
                >
                  Hoofdleiding toevoegen
                </Button>
              )}
            </Card.Content>
          </Card>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mainLeaders.map((leader) => (
            <Card key={leader.id} className="p-4">
              <Card.Header className="pb-2">
                <h3 className="text-lg font-medium">{leader.name}</h3>
              </Card.Header>
              <Card.Content className="pt-0">
                <p className="mb-3 text-sm text-gray-600">{leader.phone}</p>
                {canEdit && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="tertiary"
                      onPress={() => handleEdit("mainLeader", leader)}
                    >
                      Bewerken
                    </Button>
                  </div>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Volwassen begeleiders</h2>
          {canEdit && (
            <Button variant="primary" onPress={() => handleNew("vb")}>
              Nieuwe VB
            </Button>
          )}
        </div>

        {vbs.length === 0 && (
          <Card>
            <Card.Content className="flex flex-col items-start gap-4 px-6 py-6">
              <p className="text-gray-600">
                Er staat nog geen volwassen begeleider op de website.
              </p>
              {canEdit && (
                <Button variant="primary" onPress={() => handleNew("vb")}>
                  Volwassen begeleider toevoegen
                </Button>
              )}
            </Card.Content>
          </Card>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vbs.map((vb) => (
            <Card key={vb.id} className="p-4">
              <Card.Header className="pb-2">
                <h3 className="text-lg font-medium">{vb.name}</h3>
              </Card.Header>
              <Card.Content className="pt-0">
                <p className="mb-3 text-sm text-gray-600">{vb.phone}</p>
                {canEdit && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="tertiary"
                      onPress={() => handleEdit("vb", vb)}
                    >
                      Bewerken
                    </Button>
                  </div>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>
      </div>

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
