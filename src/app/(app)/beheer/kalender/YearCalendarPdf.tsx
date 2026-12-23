"use client";

import { useRef, useState } from "react";
import { uploadErrorToast } from "~/lib/upload-error";
import { Button, toast } from "@heroui/react";
import { FileDown, FileUp } from "lucide-react";
import { chirojaar, formatChirojaar } from "~/features/age-groups/chiro";
import { today } from "~/features/calendar/time";
import { errorToast } from "~/lib/error-toast";
import { useUploadThing } from "~/lib/uploadthing";
import { saveSettings } from "../settings-actions";

/**
 * The printed year calendar (PDF) handed out in September. Offered on the
 * public calendar as a secondary download, since it isn't kept up to date.
 */
export function YearCalendarPdf({
  initialUrl,
  canEdit,
}: {
  initialUrl: string;
  canEdit: boolean;
}) {
  const [url, setUrl] = useState(initialUrl);
  const input = useRef<HTMLInputElement>(null);

  const store = async (next: string) => {
    try {
      const result = await saveSettings(
        {
          calendarPdfUrl: next,
          calendarPdfLabel: next
            ? `Jaarkalender ${formatChirojaar(chirojaar(today()))}`
            : "",
        },
        { calendarPdfUrl: url },
      );
      if (!result.ok) throw new Error("Invalid");
      setUrl(next);
      toast.success(
        next ? "Jaarkalender staat online" : "Jaarkalender verwijderd",
      );
    } catch (error) {
      errorToast("Opslaan mislukt", () => void store(next), error);
    }
  };

  const { startUpload, isUploading } = useUploadThing("fileUploader", {
    onClientUploadComplete: (files) => {
      const uploaded = files[0]?.ufsUrl;
      if (uploaded) void store(uploaded);
    },
    onUploadError: (error) => uploadErrorToast(error, "Kies een PDF tot 8 MB."),
  });

  return (
    <div className="border-ink/10 mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-6">
      <div className="min-w-0 flex-1">
        <p className="font-medium">Jaarkalender om af te drukken</p>
        <p className="text-ink-soft text-sm">
          {url
            ? "Staat onderaan de kalender op de website, als extra naast de kalender zelf."
            : "Upload de PDF die jullie in september uitdelen; die komt dan onderaan de kalender op de website."}
        </p>
      </div>
      <div className="flex gap-2">
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-soft hover:text-ink inline-flex min-h-9 items-center gap-1.5 px-2 text-sm font-medium"
          >
            <FileDown className="size-4" aria-hidden="true" />
            Bekijken
          </a>
        )}
        {canEdit && (
          <>
            <Button
              size="sm"
              variant="secondary"
              isPending={isUploading}
              onPress={() => input.current?.click()}
            >
              <FileUp className="size-4" aria-hidden="true" />
              {url ? "Nieuwe PDF" : "PDF uploaden"}
            </Button>
            {url && (
              <Button size="sm" variant="ghost" onPress={() => void store("")}>
                Verwijderen
              </Button>
            )}
          </>
        )}
      </div>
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
