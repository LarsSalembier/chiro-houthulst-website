"use client";

import { useRef } from "react";
import { Button, toast } from "@heroui/react";
import { FileUp } from "lucide-react";
import { useUploadThing } from "~/lib/uploadthing";

/** The medical certificate parents download at Verzekering (a PDF). */
export function CertificateField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (url: string) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { startUpload, isUploading } = useUploadThing("fileUploader", {
    onClientUploadComplete: (files) => {
      const url = files[0]?.ufsUrl;
      if (url) onChange(url);
    },
    onUploadError: () => {
      toast.danger("Upload mislukt", { description: "Kies een PDF tot 8 MB." });
    },
  });
  return (
    <div>
      <p className="text-sm font-medium">Geneeskundig getuigschrift</p>
      <p className="text-ink-soft mt-1 text-sm">
        Ouders downloaden het bij Verzekering.{" "}
        {value && (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="text-bordeaux underline"
          >
            Huidig bestand bekijken
          </a>
        )}
      </p>
      {!disabled && (
        <Button
          className="mt-3"
          size="sm"
          variant="secondary"
          isPending={isUploading}
          onPress={() => input.current?.click()}
        >
          <FileUp className="size-4" aria-hidden="true" />
          {isUploading ? "Bezig met uploaden…" : "Nieuwe PDF uploaden"}
        </Button>
      )}
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void startUpload([file]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
