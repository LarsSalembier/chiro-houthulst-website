"use client";

import { errorToast } from "~/lib/error-toast";
import { useState } from "react";
import Image from "next/image";
import {
  Button,
  Card,
  Input,
  Label,
  Modal,
  Switch,
  TextArea,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { useForm } from "@tanstack/react-form";
import {
  createTentRental,
  updateTentRental,
  deleteTentRental,
  createTentRentalTerm,
  updateTentRentalTerm,
  deleteTentRentalTerm,
} from "./actions";
import CreateButton from "~/components/buttons/create-button";
import EditButton from "~/components/buttons/edit-button";
import { UploadButton } from "~/lib/uploadthing";

type TentRental = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date | null;
};

type TentRentalTerm = {
  id: number;
  text: string;
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date | null;
};

type TentverhuurAdminClientProps = {
  initialTentRentals: TentRental[];
  initialTentRentalTerms: TentRentalTerm[];
  canEdit: boolean;
};

export default function TentverhuurAdminClient({
  initialTentRentals,
  initialTentRentalTerms,
  canEdit,
}: TentverhuurAdminClientProps) {
  const [tentRentals, setTentRentals] =
    useState<TentRental[]>(initialTentRentals);
  const [tentRentalTerms, setTentRentalTerms] = useState<TentRentalTerm[]>(
    initialTentRentalTerms,
  );
  const [editingTentRental, setEditingTentRental] = useState<TentRental | null>(
    null,
  );
  const [editingTerm, setEditingTerm] = useState<TentRentalTerm | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const tentModal = useOverlayState();
  const termsModal = useOverlayState();

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      imageUrl: "",
      active: true,
    },
    onSubmit: async ({ value }) => {
      try {
        const formData = {
          ...value,
          imageUrl: uploadedImageUrl || value.imageUrl,
        };

        const wasEditing = editingTentRental !== null;
        if (editingTentRental) {
          const updatedTentRental = await updateTentRental(
            editingTentRental.id,
            formData,
          );
          setTentRentals((prev) =>
            prev
              .map((tent) =>
                tent.id === editingTentRental.id ? updatedTentRental : tent,
              )
              .filter((tent): tent is TentRental => tent !== undefined),
          );
        } else {
          const newTentRental = await createTentRental(formData);
          setTentRentals((prev) =>
            [...prev, newTentRental].filter(
              (tent): tent is TentRental => tent !== undefined,
            ),
          );
        }
        tentModal.close();
        setEditingTentRental(null);
        setUploadedImageUrl("");
        form.reset();
        toast.success("Succes", {
          description: wasEditing ? "Tent bijgewerkt" : "Tent aangemaakt",
        });
      } catch {
        errorToast("Opslaan van tent mislukt", () => form.handleSubmit());
      }
    },
  });

  const termsForm = useForm({
    defaultValues: {
      text: "",
      order: 0,
      active: true,
    },
    onSubmit: async ({ value }) => {
      try {
        const wasEditing = editingTerm !== null;
        if (editingTerm) {
          const updatedTerm = await updateTentRentalTerm(editingTerm.id, value);
          setTentRentalTerms((prev) =>
            prev
              .map((term) => (term.id === editingTerm.id ? updatedTerm : term))
              .filter((term): term is TentRentalTerm => term !== undefined),
          );
        } else {
          const newTerm = await createTentRentalTerm(value);
          setTentRentalTerms((prev) =>
            [...prev, newTerm].filter(
              (term): term is TentRentalTerm => term !== undefined,
            ),
          );
        }
        termsModal.close();
        setEditingTerm(null);
        termsForm.reset();
        toast.success("Succes", {
          description: wasEditing
            ? "Voorwaarde bijgewerkt"
            : "Voorwaarde aangemaakt",
        });
      } catch {
        errorToast("Opslaan van voorwaarde mislukt", () =>
          termsForm.handleSubmit(),
        );
      }
    },
  });

  const handleEdit = (tentRental: TentRental) => {
    setEditingTentRental(tentRental);
    setUploadedImageUrl("");
    form.setFieldValue("name", tentRental.name);
    form.setFieldValue("description", tentRental.description ?? "");
    form.setFieldValue("price", tentRental.price);
    form.setFieldValue("imageUrl", tentRental.imageUrl ?? "");
    form.setFieldValue("active", tentRental.active);
    tentModal.open();
  };

  const deleteWithRetry = async (id: number) => {
    try {
      await deleteTentRental(id);
      setTentRentals((prev) => prev.filter((tent) => tent.id !== id));
      toast.success("Succes", {
        description: "Tent verwijderd",
      });
    } catch {
      errorToast("Verwijderen van tent mislukt", () => deleteWithRetry(id));
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Weet je zeker dat je deze tent wilt verwijderen?")) {
      await deleteWithRetry(id);
    }
  };

  const handleCreate = () => {
    setEditingTentRental(null);
    setUploadedImageUrl("");
    form.reset();
    tentModal.open();
  };

  const handleEditTerm = (term: TentRentalTerm) => {
    setEditingTerm(term);
    termsForm.setFieldValue("text", term.text);
    termsForm.setFieldValue("order", term.order);
    termsForm.setFieldValue("active", term.active);
    termsModal.open();
  };

  const deleteTermWithRetry = async (id: number) => {
    try {
      await deleteTentRentalTerm(id);
      setTentRentalTerms((prev) => prev.filter((term) => term.id !== id));
      toast.success("Succes", {
        description: "Voorwaarde verwijderd",
      });
    } catch {
      errorToast("Verwijderen van voorwaarde mislukt", () =>
        deleteTermWithRetry(id),
      );
    }
  };

  const handleDeleteTerm = async (id: number) => {
    if (confirm("Weet je zeker dat je deze voorwaarde wilt verwijderen?")) {
      await deleteTermWithRetry(id);
    }
  };

  const handleCreateTerm = () => {
    setEditingTerm(null);
    termsForm.reset();
    termsModal.open();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Catalogus</h2>
        {canEdit && (
          <CreateButton onPress={handleCreate} content="Tent toevoegen" />
        )}
      </div>

      {tentRentals.length === 0 ? (
        <Card>
          <Card.Content className="flex flex-col items-start gap-4 px-6 py-6">
            <p className="text-gray-600">Er staan nog geen tenten online.</p>
            {canEdit && (
              <Button variant="primary" onPress={handleCreate}>
                Eerste tent toevoegen
              </Button>
            )}
          </Card.Content>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tentRentals.map((tent) => (
            <Card key={tent.id}>
              <Card.Header className="p-0">
                {tent.imageUrl ? (
                  <Image
                    src={tent.imageUrl}
                    alt={tent.name}
                    width={300}
                    height={200}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-gray-200">
                    <span className="text-gray-500">Geen foto</span>
                  </div>
                )}
              </Card.Header>
              <Card.Content className="p-4">
                <div className="mb-2 flex items-start justify-between">
                  <h3 className="font-semibold">{tent.name}</h3>
                  {canEdit && (
                    <EditButton
                      onPress={() => handleEdit(tent)}
                      isIconOnly
                      content="Bewerken"
                    />
                  )}
                </div>
                {tent.description ? (
                  <p className="mb-2 line-clamp-2 text-sm text-gray-600">
                    {tent.description}
                  </p>
                ) : null}
                <div className="flex items-center justify-between">
                  <span className="text-accent font-bold">
                    €{tent.price.toFixed(2)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      tent.active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {tent.active ? "Actief" : "Inactief"}
                  </span>
                </div>
              </Card.Content>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Algemene voorwaarden</h2>
          {canEdit && (
            <CreateButton
              onPress={handleCreateTerm}
              content="Voorwaarde toevoegen"
            />
          )}
        </div>

        {tentRentalTerms.length === 0 ? (
          <Card>
            <Card.Content className="flex flex-col items-start gap-4 px-6 py-6">
              <p className="text-gray-600">
                Er staan nog geen huurvoorwaarden online.
              </p>
              {canEdit && (
                <Button variant="primary" onPress={handleCreateTerm}>
                  Eerste voorwaarde toevoegen
                </Button>
              )}
            </Card.Content>
          </Card>
        ) : (
          <div className="space-y-2">
            {tentRentalTerms.map((term) => (
              <Card key={term.id}>
                <Card.Content className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500">
                          #{term.order}
                        </span>
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            term.active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {term.active ? "Actief" : "Inactief"}
                        </span>
                      </div>
                      <p className="text-gray-700">{term.text}</p>
                    </div>
                    {canEdit && (
                      <div className="ml-4">
                        <EditButton
                          onPress={() => handleEditTerm(term)}
                          content="Bewerken"
                          isIconOnly
                        />
                      </div>
                    )}
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal state={tentModal}>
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
                    <Modal.Heading>
                      {editingTentRental
                        ? "Tent bewerken"
                        : "Nieuwe tent toevoegen"}
                    </Modal.Heading>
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
                          <Input placeholder="Bijv. 4-persoons tent" />
                        </TextField>
                      )}
                    </form.Field>

                    <form.Field name="description">
                      {(field) => (
                        <TextField
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Beschrijving</Label>
                          <TextArea placeholder="Beschrijving van de tent..." />
                        </TextField>
                      )}
                    </form.Field>

                    <form.Field name="price">
                      {(field) => (
                        <TextField
                          isRequired
                          type="number"
                          value={field.state.value.toString()}
                          onChange={(value) =>
                            field.handleChange(parseFloat(value) || 0)
                          }
                        >
                          <Label>Prijs (€)</Label>
                          <Input step="0.01" min="0" placeholder="0.00" />
                        </TextField>
                      )}
                    </form.Field>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Foto</p>
                      <UploadButton
                        endpoint="imageUploader"
                        onClientUploadComplete={(res) => {
                          const file = res?.[0];
                          if (file) {
                            const url = file.ufsUrl;
                            setUploadedImageUrl(url);
                            form.setFieldValue("imageUrl", url);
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
                            Foto geüpload!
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

                    <form.Field name="active">
                      {(field) => (
                        <Switch
                          isSelected={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Switch.Content>
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                            Actief (zichtbaar op website)
                          </Switch.Content>
                        </Switch>
                      )}
                    </form.Field>
                  </Modal.Body>
                  <Modal.Footer>
                    {editingTentRental && (
                      <Button
                        variant="danger-soft"
                        className="mr-auto"
                        onPress={() => {
                          const id = editingTentRental.id;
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
                    <Button variant="primary" type="submit">
                      {editingTentRental ? "Tent opslaan" : "Tent toevoegen"}
                    </Button>
                  </Modal.Footer>
                </form>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <Modal state={termsModal}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="md">
            <Modal.Dialog>
              {({ close }) => (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    void termsForm.handleSubmit();
                  }}
                >
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>
                      {editingTerm
                        ? "Voorwaarde bewerken"
                        : "Nieuwe voorwaarde toevoegen"}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body className="space-y-4">
                    <termsForm.Field name="text">
                      {(field) => (
                        <TextField
                          isRequired
                          value={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Label>Voorwaarde</Label>
                          <TextArea placeholder="Bijv. Tenten moeten minimaal 1 week van tevoren gereserveerd worden" />
                        </TextField>
                      )}
                    </termsForm.Field>

                    <termsForm.Field name="order">
                      {(field) => (
                        <TextField
                          isRequired
                          type="number"
                          value={field.state.value.toString()}
                          onChange={(value) =>
                            field.handleChange(parseInt(value, 10) || 0)
                          }
                        >
                          <Label>Volgorde</Label>
                          <Input min="0" placeholder="0" />
                        </TextField>
                      )}
                    </termsForm.Field>

                    <termsForm.Field name="active">
                      {(field) => (
                        <Switch
                          isSelected={field.state.value}
                          onChange={field.handleChange}
                        >
                          <Switch.Content>
                            <Switch.Control>
                              <Switch.Thumb />
                            </Switch.Control>
                            Actief (zichtbaar op website)
                          </Switch.Content>
                        </Switch>
                      )}
                    </termsForm.Field>
                  </Modal.Body>
                  <Modal.Footer>
                    {editingTerm && (
                      <Button
                        variant="danger-soft"
                        className="mr-auto"
                        onPress={() => {
                          const id = editingTerm.id;
                          close();
                          void handleDeleteTerm(id);
                        }}
                      >
                        Verwijderen
                      </Button>
                    )}
                    <Button variant="ghost" onPress={close}>
                      Annuleren
                    </Button>
                    <Button variant="primary" type="submit">
                      {editingTerm
                        ? "Voorwaarde opslaan"
                        : "Voorwaarde toevoegen"}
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
