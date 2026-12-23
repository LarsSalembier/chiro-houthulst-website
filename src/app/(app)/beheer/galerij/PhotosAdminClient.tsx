"use client";

import { useRef, useState } from "react";
import { uploadErrorToast } from "~/lib/upload-error";
import Image from "next/image";
import { Button, Input, Label, Switch, TextField, toast } from "@heroui/react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2 } from "lucide-react";
import type { GalleryPhoto } from "~/server/db/schema";
import { errorToast } from "~/lib/error-toast";
import { useUploadThing } from "~/lib/uploadthing";
import {
  addPhotos,
  adoptDefaultPhotos,
  deletePhoto,
  reorderPhotos,
  setPhotoUse,
  updatePhotoAlt,
} from "./actions";

/**
 * The gallery: the strip on the homepage, and the photos activities without
 * their own photo pick from. Order here is the order on the homepage.
 */
export function PhotosAdminClient({
  initial,
  canEdit,
}: {
  initial: GalleryPhoto[];
  canEdit: boolean;
}) {
  const [items, setItems] = useState(initial);
  const [link, setLink] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const { startUpload, isUploading } = useUploadThing("galleryUploader", {
    onClientUploadComplete: async (files) => {
      try {
        setItems(
          await addPhotos(files.map((f) => ({ url: f.ufsUrl, alt: "" }))),
        );
        toast.success(
          files.length === 1
            ? "Foto toegevoegd"
            : `${files.length} foto's toegevoegd`,
          { description: "Beschrijf kort wat erop staat." },
        );
      } catch (error) {
        errorToast("Opslaan mislukt", () => undefined, error);
      }
    },
    onUploadError: (error) =>
      uploadErrorToast(error, "Foto's tot 8 MB, maximum 20 tegelijk."),
  });

  const addLink = async () => {
    try {
      setItems(await addPhotos([{ url: link.trim(), alt: "" }]));
      setLink("");
      setLinkOpen(false);
    } catch (error) {
      errorToast("Deze link werkt niet", () => void addLink(), error);
    }
  };

  const move = async (index: number, by: -1 | 1) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item!);
    const previous = items;
    setItems(next);
    try {
      await reorderPhotos(next.map((p) => p.id));
    } catch (error) {
      setItems(previous);
      errorToast(
        "Volgorde aanpassen mislukt",
        () => void move(index, by),
        error,
      );
    }
  };

  const remove = async (photo: GalleryPhoto) => {
    if (!confirm("Deze foto uit de galerij halen?")) return;
    try {
      setItems(await deletePhoto(photo.id));
    } catch (error) {
      errorToast("Verwijderen mislukt", () => void remove(photo), error);
    }
  };

  const changeUse = async (
    photo: GalleryPhoto,
    patch: { inStrip?: boolean; asCover?: boolean },
  ) => {
    setItems((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, ...patch } : p)),
    );
    try {
      await setPhotoUse(photo.id, patch);
    } catch (error) {
      setItems((prev) => prev.map((p) => (p.id === photo.id ? photo : p)));
      errorToast(
        "Aanpassen mislukt",
        () => void changeUse(photo, patch),
        error,
      );
    }
  };

  const saveAlt = async (photo: GalleryPhoto, alt: string) => {
    if (alt === photo.alt) return;
    try {
      await updatePhotoAlt(photo.id, alt);
      setItems((prev) =>
        prev.map((p) => (p.id === photo.id ? { ...p, alt } : p)),
      );
    } catch (error) {
      errorToast("Opslaan mislukt", () => void saveAlt(photo, alt), error);
    }
  };

  return (
    <div>
      {canEdit && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            isPending={isUploading}
            onPress={() => input.current?.click()}
          >
            <ImagePlus className="size-4" aria-hidden="true" />
            Foto&apos;s uploaden
          </Button>
          <Button variant="ghost" onPress={() => setLinkOpen(!linkOpen)}>
            <Link2 className="size-4" aria-hidden="true" />
            Link plakken
          </Button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              if (files.length > 0) void startUpload(files);
              e.target.value = "";
            }}
          />
          {linkOpen && (
            <form
              className="flex w-full max-w-xl items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void addLink();
              }}
            >
              <TextField
                value={link}
                onChange={setLink}
                className="flex-1"
                autoFocus
              >
                <Label>Link naar een foto</Label>
                <Input type="url" placeholder="https://…" />
              </TextField>
              <Button type="submit" variant="secondary">
                Toevoegen
              </Button>
            </form>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="border-ink/10 flex flex-col items-start gap-4 border-y py-8">
          <p className="text-ink-soft max-w-lg">
            De galerij is leeg, dus de website toont de vaste foto&apos;s. Neem
            die over om ze hier te beheren, of upload eigen foto&apos;s.
          </p>
          {canEdit && (
            <Button
              variant="secondary"
              onPress={async () => {
                try {
                  setItems(await adoptDefaultPhotos());
                } catch (error) {
                  errorToast("Overnemen mislukt", () => undefined, error);
                }
              }}
            >
              Vaste foto&apos;s overnemen
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((photo, index) => (
            <li key={photo.id}>
              <Image
                src={photo.url}
                alt={photo.alt}
                width={600}
                height={450}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 flex items-end gap-1">
                <TextField
                  defaultValue={photo.alt}
                  onBlur={(e) =>
                    void saveAlt(photo, (e.target as HTMLInputElement).value)
                  }
                  isDisabled={!canEdit}
                  className="flex-1"
                  aria-label="Wat staat erop?"
                >
                  <Input placeholder="Wat staat erop?" />
                </TextField>
                {canEdit && (
                  <>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label="Naar voor"
                      isDisabled={index === 0}
                      onPress={() => void move(index, -1)}
                    >
                      <ArrowLeft className="size-4" />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label="Naar achter"
                      isDisabled={index === items.length - 1}
                      onPress={() => void move(index, 1)}
                    >
                      <ArrowRight className="size-4" />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label="Foto verwijderen"
                      onPress={() => void remove(photo)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                <Switch
                  size="sm"
                  isSelected={photo.inStrip}
                  isDisabled={!canEdit}
                  onChange={(inStrip) => void changeUse(photo, { inStrip })}
                >
                  <Switch.Content className="flex items-center gap-2">
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm">In de fotostrook</Label>
                  </Switch.Content>
                </Switch>
                <Switch
                  size="sm"
                  isSelected={photo.asCover}
                  isDisabled={!canEdit}
                  onChange={(asCover) => void changeUse(photo, { asCover })}
                >
                  <Switch.Content className="flex items-center gap-2">
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm">Als standaardfoto</Label>
                  </Switch.Content>
                </Switch>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
