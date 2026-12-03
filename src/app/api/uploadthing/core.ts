import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { getAccess } from "~/lib/auth";

const f = createUploadthing();

/**
 * Admin-only image uploads (calendar covers, tent rental photos).
 * Keep `/api/uploadthing` publicly reachable — UploadThing callbacks are signed.
 */
export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      const access = await getAccess();
      if (!access?.canEditSomething) {
        throw new UploadThingError("Unauthorized");
      }
      return { userId: access.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
  /** Admin-only: several photos at once for the gallery. */
  galleryUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 20 },
  })
    .middleware(async () => {
      const access = await getAccess();
      if (!access?.canEditSomething) {
        throw new UploadThingError("Unauthorized");
      }
      return { userId: access.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
  /** Admin-only attachments for events: a letter, a packing list, a map. */
  fileUploader: f({
    pdf: { maxFileSize: "8MB", maxFileCount: 1 },
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const access = await getAccess();
      if (!access?.canEditSomething) {
        throw new UploadThingError("Unauthorized");
      }
      return { userId: access.userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
