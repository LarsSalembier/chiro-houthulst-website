import { currentUser } from "@clerk/nextjs/server";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

import { hasAdminRole } from "~/lib/auth";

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
      const user = await currentUser();
      if (!user || !hasAdminRole(user)) {
        // UploadThing requires UploadThingError (not a subclass of Error in typings).
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw new UploadThingError("Unauthorized");
      }
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
