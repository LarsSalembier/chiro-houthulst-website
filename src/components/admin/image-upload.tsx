"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  Button,
  Input,
  Label,
  Modal,
  ProgressBar,
  TextField,
  toast,
  useOverlayState,
} from "@heroui/react";
import { addPhotos } from "~/app/(app)/beheer/galerij/actions";
import { errorToast } from "~/lib/error-toast";
import { uploadErrorToast } from "~/lib/upload-error";
import { useGallery } from "./gallery-context";
import { ImagePlus } from "lucide-react";
import { useUploadThing } from "~/lib/uploadthing";
import { cn } from "~/lib/cn";
import { CropModal } from "./crop-modal";

/**
 * A photo slot in the shape it gets on the website (16:10). Drop a photo on
 * it or click to choose one; the preview shows straight away.
 */
export function ImageUpload({
  value,
  onChange,
  fallback,
  label = "Coverfoto",
  removable = true,
  aspect = 16 / 10,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  /** Shown dimmed when there is no photo: what the website uses instead. */
  fallback?: string;
  label?: string;
  /** False for photos the site always needs (homepage). */
  removable?: boolean;
  /** The shape it gets on the website, preselected when cropping. */
  aspect?: number;
}) {
  const [toCrop, setToCrop] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const gallery = useGallery();
  const picker = useOverlayState();
  const inGallery = !value || gallery.photos.some((p) => p.url === value);
  const addToGallery = async () => {
    if (!value) return;
    try {
      const rows = await addPhotos([{ url: value, alt: "" }]);
      const added = rows.find((r) => r.url === value);
      if (added) gallery.add(added);
      toast.success("In de galerij gezet");
    } catch (error) {
      errorToast(
        "Toevoegen aan de galerij mislukt",
        () => void addToGallery(),
        error,
      );
    }
  };
  const [link, setLink] = useState("");
  const applyLink = () => {
    const url = link.trim();
    if (!/^https?:\/\/\S+/.test(url)) {
      toast.danger("Geen geldige link", {
        description: "Plak de volledige link naar de foto, met https://",
      });
      return;
    }
    onChange(url);
    setLink("");
    setLinkOpen(false);
  };

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    onUploadProgress: setProgress,
    onClientUploadComplete: (files) => {
      const url = files[0]?.ufsUrl;
      if (url) onChange(url);
      setProgress(null);
      setLocalPreview(null);
    },
    onUploadError: (error) => {
      setProgress(null);
      setLocalPreview(null);
      uploadErrorToast(error, "Kies een foto kleiner dan 4 MB.");
    },
  });

  /** A chosen photo first goes past the crop step. */
  const upload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.danger("Dit is geen foto", {
        description: "Kies een JPG-, PNG- of WebP-bestand.",
      });
      return;
    }
    // Animated GIFs and SVGs would lose what makes them special.
    if (file.type === "image/gif" || file.type === "image/svg+xml") {
      send(file);
      return;
    }
    setToCrop(file);
  };
  /** Crop the photo that's there: fetch it, then the same crop step. */
  const [fetching, setFetching] = useState(false);
  const recrop = async () => {
    if (!value) return;
    setFetching(true);
    try {
      const response = await fetch(value);
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      const name = value.split("/").pop()?.split("?")[0] || "foto";
      setToCrop(new File([blob], name, { type: blob.type || "image/jpeg" }));
    } catch {
      toast.danger("Deze foto kan niet bijgesneden worden", {
        description: "Download ze en upload ze opnieuw, dan kan het wel.",
      });
    } finally {
      setFetching(false);
    }
  };
  const send = (file: File) => {
    setToCrop(null);
    setLocalPreview(URL.createObjectURL(file));
    setProgress(0);
    void startUpload([file]);
  };

  const shown = localPreview ?? value;

  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files[0]);
        }}
        // The slot has the shape the photo gets on the website, so what
        // you see here is what visitors see.
        style={{ aspectRatio: aspect }}
        className={cn(
          "group border-ink/15 relative w-full overflow-hidden rounded-2xl border transition-colors",
          aspect < 1 ? "max-w-xs" : aspect === 1 ? "max-w-[16rem]" : "",
          dragging && "border-bordeaux bg-bordeaux/5 border-2 border-dashed",
          !shown && "border-dashed",
        )}
      >
        {shown ? (
          <Image
            src={shown}
            alt=""
            fill
            unoptimized={shown.startsWith("blob:")}
            sizes="(min-width: 1024px) 40rem, 100vw"
            className={cn("object-cover", isUploading && "opacity-60")}
          />
        ) : fallback ? (
          <Image
            src={fallback}
            alt=""
            fill
            sizes="(min-width: 1024px) 40rem, 100vw"
            className="object-cover opacity-25 grayscale"
          />
        ) : null}

        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={isUploading}
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-2 text-center focus-visible:outline-2 focus-visible:-outline-offset-4",
            shown &&
              "bg-ink/0 hover:bg-ink/30 text-transparent hover:text-white",
          )}
        >
          {!shown && (
            <>
              <ImagePlus className="text-ink-soft size-8" aria-hidden="true" />
              <span className="font-semibold">Sleep een foto hierheen</span>
              <span className="text-ink-soft text-sm">
                of klik om er een te kiezen. JPG, PNG of WebP, tot 4 MB.
                {fallback && " Zonder foto toont de website een standaardfoto."}
              </span>
            </>
          )}
          {shown && !isUploading && (
            <span className="font-semibold">Andere foto kiezen</span>
          )}
        </button>

        {isUploading && (
          <div className="absolute inset-x-4 bottom-4">
            <ProgressBar aria-label="Bezig met uploaden" value={progress ?? 0}>
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
          </div>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {!isUploading && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onPress={() => input.current?.click()}
          >
            {value ? "Andere foto uploaden" : "Uploaden"}
          </Button>
          {value && (
            <Button
              size="sm"
              variant="secondary"
              isPending={fetching}
              onPress={() => void recrop()}
            >
              Bijsnijden
            </Button>
          )}
          {gallery.photos.length > 0 && (
            <Button size="sm" variant="secondary" onPress={picker.open}>
              Uit de galerij
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onPress={() => setLinkOpen(!linkOpen)}
          >
            Link plakken
          </Button>
          {value && removable && (
            <Button size="sm" variant="ghost" onPress={() => onChange(null)}>
              Foto verwijderen
            </Button>
          )}
        </div>
      )}
      {value && !isUploading && !inGallery && (
        <button
          type="button"
          onClick={() => void addToGallery()}
          className="text-bordeaux mt-2 min-h-9 text-sm font-medium hover:underline"
        >
          Deze foto ook in de galerij zetten
        </button>
      )}
      {linkOpen && (
        <div className="mt-3 flex items-end gap-2">
          <TextField
            value={link}
            onChange={setLink}
            className="flex-1"
            autoFocus
          >
            <Label>Link naar een foto</Label>
            <Input
              type="url"
              placeholder="https://…"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyLink();
                }
              }}
            />
          </TextField>
          <Button size="sm" variant="secondary" onPress={applyLink}>
            Gebruiken
          </Button>
        </div>
      )}

      <Modal state={picker}>
        <Modal.Backdrop variant="blur">
          <Modal.Container size="lg" scroll="inside">
            <Modal.Dialog>
              {({ close }) => (
                <>
                  <Modal.CloseTrigger />
                  <Modal.Header>
                    <Modal.Heading>Kies een foto uit de galerij</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {gallery.photos.map((photo) => (
                        <li key={photo.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onChange(photo.url);
                              close();
                            }}
                            className={cn(
                              "press block w-full overflow-hidden rounded-xl ring-offset-2 focus-visible:ring-2",
                              photo.url === value && "ring-bordeaux ring-2",
                            )}
                          >
                            <Image
                              src={photo.url}
                              alt={photo.alt}
                              width={320}
                              height={240}
                              sizes="200px"
                              className="aspect-[4/3] w-full object-cover"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Modal.Body>
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
      {toCrop && (
        <CropModal
          key={`${toCrop.name}-${toCrop.lastModified}`}
          file={toCrop}
          aspect={aspect}
          onDone={send}
          onCancel={() => setToCrop(null)}
        />
      )}
    </div>
  );
}
