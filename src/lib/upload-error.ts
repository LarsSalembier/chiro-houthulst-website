import { toast } from "@heroui/react";
import { errorToast } from "./error-toast";

/** UploadThing's error codes for a file that's not allowed as it is. */
const TOO_MUCH = new Set([
  "TOO_LARGE",
  "FILE_LIMIT_EXCEEDED",
  "TOO_MANY_FILES",
  "TOO_SMALL",
  "INVALID_FILE_TYPE",
]);

/**
 * A failed upload: a file that's too big (or too many) says what's allowed;
 * anything else goes past errorToast, which tells "no internet", "logged
 * out" and "the photo service is down" apart.
 *
 * @param limits What's allowed, for the too-big case: "Foto's tot 4 MB."
 */
export function uploadErrorToast(
  error: { code?: string } | undefined,
  limits: string,
) {
  console.error("Upload failed:", error);
  if (error?.code && TOO_MUCH.has(error.code)) {
    toast.danger("Dit bestand past niet", { description: limits });
    return;
  }
  errorToast(
    "Uploaden lukt even niet: de fotodienst (UploadThing) reageert niet. Probeer het zo meteen opnieuw.",
    undefined,
    error,
  );
}
