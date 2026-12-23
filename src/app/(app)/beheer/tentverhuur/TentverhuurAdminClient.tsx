"use client";

import { errorToast } from "~/lib/error-toast";
import { uploadErrorToast } from "~/lib/upload-error";
import { versionOf } from "~/lib/version";
import { AdminSectionHeader } from "~/components/admin/admin-header";
import {
  CATEGORY_LABELS,
  formatTentDescription,
  formatTentPrice,
  type RentalCategory,
} from "~/features/tents/format";
import { TentPlaceholder } from "~/features/tents/tent-placeholder";
import { useState } from "react";
import Image from "next/image";
import {
  Button,
  Input,
  Label,
  ListBox,
  Modal,
  NumberField,
  Select,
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
import { UploadButton } from "~/lib/uploadthing";

type TentRental = {
  id: number;
  name: string;
  description: string | null;
  category: RentalCategory;
  price: number;
  priceUnit: string | null;
  deposit: number | null;
  size: string | null;
  capacity: number | null;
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
      priceUnit: "",
      deposit: 0,
      size: "",
      capacity: 0,
      category: "tent" as RentalCategory,
      imageUrl: "",
      active: true,
    },
    onSubmit: async ({ value }) => {
      try {
        const formData = {
          ...value,
          priceUnit: value.priceUnit.trim() || null,
          size: value.size.trim() || null,
          deposit: value.deposit > 0 ? value.deposit : null,
          capacity: value.capacity > 0 ? Math.round(value.capacity) : null,
          imageUrl: uploadedImageUrl || value.imageUrl,
        };

        const wasEditing = editingTentRental !== null;
        if (editingTentRental) {
          const updatedTentRental = await updateTentRental(
            editingTentRental.id,
            formData,
            versionOf(editingTentRental.updatedAt),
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
      } catch (error) {
        errorToast(
          "Opslaan van tent mislukt",
          () => form.handleSubmit(),
          error,
        );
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
          const updatedTerm = await updateTentRentalTerm(
            editingTerm.id,
            value,
            versionOf(editingTerm.updatedAt),
          );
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
      } catch (error) {
        errorToast(
          "Opslaan van voorwaarde mislukt",
          () => termsForm.handleSubmit(),
          error,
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
    form.setFieldValue("priceUnit", tentRental.priceUnit ?? "");
    form.setFieldValue("deposit", tentRental.deposit ?? 0);
    form.setFieldValue("size", tentRental.size ?? "");
    form.setFieldValue("capacity", tentRental.capacity ?? 0);
    form.setFieldValue("category", tentRental.category);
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
    } catch (error) {
      errorToast(
        "Verwijderen van tent mislukt",
        () => deleteWithRetry(id),
        error,
      );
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
    } catch (error) {
      errorToast(
        "Verwijderen van voorwaarde mislukt",
        () => deleteTermWithRetry(id),
        error,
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
    <div>
      <AdminSectionHeader
        title="Tenten"
        action={
          canEdit && (
            <Button variant="primary" onPress={handleCreate}>
              Tent toevoegen
            </Button>
          )
        }
      />
      {tentRentals.length === 0 ? (
        <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
          <p className="text-ink-soft">Er staan nog geen tenten online.</p>
          {canEdit && (
            <Button variant="primary" onPress={handleCreate}>
              Eerste tent toevoegen
            </Button>
          )}
        </div>
      ) : (
        <div className="-mx-5 overflow-x-auto sm:mx-0">
          <table className="w-full table-fixed text-left">
            <thead className="text-ink-soft border-ink/10 border-b text-sm">
              <tr>
                <th className="py-3 pr-4 pl-5 font-normal sm:pl-0">Tent</th>
                <th className="w-28 py-3 pr-4 text-right font-normal">Prijs</th>
                <th className="hidden w-36 py-3 pr-4 font-normal md:table-cell">
                  Op de website
                </th>
                <th className="w-28 py-3 pr-5 sm:pr-0">
                  <span className="sr-only">Acties</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-ink/10 divide-y">
              {tentRentals.map((tent) => (
                <tr key={tent.id} className="align-middle">
                  <td className="py-4 pr-4 pl-5 sm:pl-0">
                    <div className="flex items-center gap-4">
                      {tent.imageUrl ? (
                        <Image
                          src={tent.imageUrl}
                          alt=""
                          width={96}
                          height={72}
                          className="aspect-[4/3] w-20 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <TentPlaceholder className="aspect-[4/3] w-20 shrink-0 rounded-lg" />
                      )}
                      <div className="min-w-0">
                        <span className="font-medium">{tent.name}</span>
                        {!tent.active && (
                          <span className="text-ink-soft text-sm md:hidden">
                            {" "}
                            (verborgen)
                          </span>
                        )}
                        <span className="text-ink-soft mt-1 line-clamp-1 block text-sm">
                          {formatTentDescription(tent.description)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-right tabular-nums">
                    {formatTentPrice(tent.price)}
                  </td>
                  <td className="text-ink-soft hidden py-4 pr-4 md:table-cell">
                    {tent.active ? "Zichtbaar" : "Verborgen"}
                  </td>
                  <td className="py-4 pr-5 text-right sm:pr-0">
                    {canEdit && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onPress={() => handleEdit(tent)}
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
      )}

      <AdminSectionHeader
        title="Huurvoorwaarden"
        action={
          canEdit && (
            <Button variant="primary" onPress={handleCreateTerm}>
              Voorwaarde toevoegen
            </Button>
          )
        }
      />
      {tentRentalTerms.length === 0 ? (
        <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
          <p className="text-ink-soft">
            Er staan nog geen huurvoorwaarden online.
          </p>
          {canEdit && (
            <Button variant="primary" onPress={handleCreateTerm}>
              Eerste voorwaarde toevoegen
            </Button>
          )}
        </div>
      ) : (
        <ol className="divide-ink/10 border-ink/10 divide-y border-y">
          {[...tentRentalTerms]
            .sort((a, b) => a.order - b.order)
            .map((term, index) => (
              <li key={term.id} className="flex items-baseline gap-4 py-4">
                <span className="text-ink-soft w-6 shrink-0 text-right tabular-nums">
                  {index + 1}.
                </span>
                <span className="flex-1">
                  {term.text}
                  {!term.active && (
                    <span className="text-ink-soft"> (verborgen)</span>
                  )}
                </span>
                {canEdit && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onPress={() => handleEditTerm(term)}
                  >
                    Bewerken
                  </Button>
                )}
              </li>
            ))}
        </ol>
      )}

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

                    <form.Field name="category">
                      {(field) => (
                        <Select
                          value={field.state.value}
                          onChange={(key) =>
                            key && field.handleChange(key as RentalCategory)
                          }
                        >
                          <Label>Soort</Label>
                          <Select.Trigger>
                            <Select.Value />
                            <Select.Indicator />
                          </Select.Trigger>
                          <Select.Popover>
                            <ListBox>
                              {(
                                Object.keys(CATEGORY_LABELS) as RentalCategory[]
                              ).map((c) => (
                                <ListBox.Item
                                  key={c}
                                  id={c}
                                  textValue={CATEGORY_LABELS[c].one}
                                >
                                  {CATEGORY_LABELS[c].one}
                                  <ListBox.ItemIndicator />
                                </ListBox.Item>
                              ))}
                            </ListBox>
                          </Select.Popover>
                        </Select>
                      )}
                    </form.Field>

                    <div className="grid grid-cols-2 gap-4">
                      <form.Field name="price">
                        {(field) => (
                          <NumberField
                            isRequired
                            value={field.state.value}
                            onChange={(v) =>
                              field.handleChange(Number.isFinite(v) ? v : 0)
                            }
                            minValue={0}
                            formatOptions={{
                              style: "currency",
                              currency: "EUR",
                            }}
                          >
                            <Label>Prijs</Label>
                            <NumberField.Group>
                              <NumberField.Input />
                            </NumberField.Group>
                          </NumberField>
                        )}
                      </form.Field>
                      <form.Field name="priceUnit">
                        {(field) => (
                          <TextField
                            value={field.state.value}
                            onChange={field.handleChange}
                          >
                            <Label>Per</Label>
                            <Input placeholder="per weekend" />
                          </TextField>
                        )}
                      </form.Field>
                      <form.Field name="size">
                        {(field) => (
                          <TextField
                            value={field.state.value}
                            onChange={field.handleChange}
                          >
                            <Label>Afmetingen</Label>
                            <Input placeholder="6 × 12 m" />
                          </TextField>
                        )}
                      </form.Field>
                      <form.Field name="capacity">
                        {(field) => (
                          <NumberField
                            value={field.state.value || NaN}
                            onChange={(v) =>
                              field.handleChange(Number.isFinite(v) ? v : 0)
                            }
                            minValue={0}
                          >
                            <Label>Plaats voor (personen)</Label>
                            <NumberField.Group>
                              <NumberField.Input />
                            </NumberField.Group>
                          </NumberField>
                        )}
                      </form.Field>
                      <form.Field name="deposit">
                        {(field) => (
                          <NumberField
                            value={field.state.value || NaN}
                            onChange={(v) =>
                              field.handleChange(Number.isFinite(v) ? v : 0)
                            }
                            minValue={0}
                            formatOptions={{
                              style: "currency",
                              currency: "EUR",
                            }}
                          >
                            <Label>Waarborg</Label>
                            <NumberField.Group>
                              <NumberField.Input />
                            </NumberField.Group>
                          </NumberField>
                        )}
                      </form.Field>
                    </div>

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
                        onUploadError={(error) =>
                          uploadErrorToast(error, "Foto's tot 4 MB.")
                        }
                        appearance={{
                          container: "items-start",
                          button:
                            "bg-bordeaux! text-paper! h-10! w-auto! rounded-full! px-5! text-sm! font-semibold! after:bg-bordeaux-deep!",
                          allowedContent: "text-xs text-ink-soft",
                        }}
                        content={{
                          button: "Foto kiezen",
                          allowedContent: "Een foto tot 4 MB",
                        }}
                      />
                      {uploadedImageUrl ? (
                        <div className="mt-2">
                          <p className="text-ink-soft mb-2 text-xs">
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
                            Zichtbaar op de website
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
                            Zichtbaar op de website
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
