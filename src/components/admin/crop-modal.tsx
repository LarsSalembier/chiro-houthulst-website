"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button, Modal, useOverlayState } from "@heroui/react";
import { cn } from "~/lib/cn";

const SHAPES: { label: string; aspect: number | null }[] = [
  { label: "Breed", aspect: 16 / 10 },
  { label: "Foto", aspect: 4 / 3 },
  { label: "Vierkant", aspect: 1 },
  { label: "Portret", aspect: 4 / 5 },
  { label: "Origineel", aspect: null },
];

/** Longest side of what we upload: sharp on any screen, light to load. */
const MAX_SIDE = 2400;

async function cropToFile(file: File, url: string, area: Area) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const scale = Math.min(1, MAX_SIDE / Math.max(area.width, area.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  // PNG keeps transparency (badges, mascots); everything else as JPEG.
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.88),
  );
  if (!blob) return file;
  const name =
    file.name.replace(/\.\w+$/, "") + (type === "image/png" ? ".png" : ".jpg");
  return new File([blob], name, { type });
}

/**
 * Before a photo is uploaded: drag it into place, zoom, pick a shape. Or
 * keep it as it is.
 */
export function CropModal({
  file,
  aspect,
  onDone,
  onCancel,
}: {
  file: File;
  /** The shape the photo gets on the website, preselected. */
  aspect: number;
  onDone: (file: File) => void;
  onCancel: () => void;
}) {
  // Mounted per photo (keyed by the parent), so state starts fresh.
  const state = useOverlayState({ defaultOpen: true });
  const [url] = useState(() => URL.createObjectURL(file));
  const [natural, setNatural] = useState(4 / 3);
  const [shape, setShape] = useState<number | null>(aspect);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  // Freed once the photo is done with (not in an effect: React runs those
  // twice in development, which would free it while still showing).
  const close = () => {
    state.close();
    URL.revokeObjectURL(url);
    onCancel();
  };
  const finish = async (cropIt: boolean) => {
    setBusy(true);
    try {
      onDone(cropIt && area ? await cropToFile(file, url, area) : file);
      state.close();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal state={state}>
      <Modal.Backdrop variant="blur" isDismissable={false}>
        <Modal.Container size="lg">
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>Foto bijsnijden</Modal.Heading>
              <p className="text-ink-soft text-sm">
                Sleep de foto op zijn plaats en zoom in waar nodig.
              </p>
            </Modal.Header>
            <Modal.Body className="space-y-4">
              <div className="bg-ink relative h-[min(60vh,26rem)] overflow-hidden rounded-xl">
                {url && (
                  <Cropper
                    image={url}
                    crop={crop}
                    zoom={zoom}
                    maxZoom={4}
                    aspect={shape ?? natural}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_, pixels) => setArea(pixels)}
                    onMediaLoaded={(media) =>
                      setNatural(media.naturalWidth / media.naturalHeight)
                    }
                    showGrid={false}
                  />
                )}
              </div>
              <label className="flex items-center gap-3 text-sm font-medium">
                Zoom
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="accent-bordeaux flex-1"
                />
              </label>
              <div
                role="radiogroup"
                aria-label="Vorm"
                className="flex flex-wrap gap-2"
              >
                {SHAPES.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    role="radio"
                    aria-checked={shape === s.aspect}
                    onClick={() => setShape(s.aspect)}
                    className={cn(
                      "press min-h-9 rounded-full border px-3 text-sm font-medium",
                      shape === s.aspect
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/15 hover:border-ink/40",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" className="mr-auto" onPress={close}>
                Annuleren
              </Button>
              <Button
                variant="secondary"
                isDisabled={busy}
                onPress={() => void finish(false)}
              >
                Niet bijsnijden
              </Button>
              <Button
                variant="primary"
                isPending={busy}
                onPress={() => void finish(true)}
              >
                Gebruiken
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
