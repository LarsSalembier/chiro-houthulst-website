/**
 * The format of the leidingsploeg seed. The data itself (names, ages,
 * photos of real people) is never committed, since the repo is public: it
 * lives in `seed-data/leiding.json` (git-ignored). `pnpm db:seed` reads that
 * file; on production you upload it at Websitebeheer → Onderhoud.
 *
 * Photos are URLs of images already uploaded to UploadThing.
 */
import { z } from "zod";

const text = z.string().trim().min(1).max(255);
const year = z.number().int().min(1950).max(2100);
const url = z.url().max(2000);

export const leidingSeedSchema = z.object({
  /** The Chirojaar (start year) the ages and years below are from. */
  year,
  /** The Chiro's general phone number (Websitebeheer → Algemeen). */
  phone: z.string().trim().max(30).optional(),
  people: z
    .array(
      z.object({
        name: text,
        role: z.enum(["hoofdleiding", "vb", "leiding"]),
        /** Afdelingen by name; a split one means its running parts. */
        groups: z.array(text).max(10),
        /** Shown at Contact (hoofdleiding, VB) when given. */
        phone: z.string().trim().max(30).optional(),
        email: z.email().optional(),
        photo: url.optional(),
        // The kaartje: leave out what isn't known (a VB has none).
        age: z.number().int().min(10).max(99).optional(),
        /** "18de jaar" Chiro: the nth year, that Chirojaar. */
        chiroYear: z.number().int().min(1).max(60).optional(),
        /** "4de jaar hoofdleiding". */
        roleYear: z.number().int().min(1).max(30).optional(),
        study: text.optional(),
        adventure: text.optional(),
        song: text.optional(),
        fact: z.string().trim().min(1).max(1000).optional(),
      }),
    )
    .min(1)
    .max(200),
  /** Group photo of each afdeling's leiding, by afdeling name. */
  teamPhotos: z.record(z.string(), url),
  hoofdleidingPhoto: url.optional(),
  /** Team photos for the gallery library (not the carousel). */
  teamGallery: z.array(z.object({ url, alt: text })).max(50),
});

export type LeidingSeed = z.infer<typeof leidingSeedSchema>;

/** Parses the uploaded or local seed file, with a readable error. */
export function parseLeidingSeed(json: string): LeidingSeed {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error("Dat is geen geldig JSON-bestand.");
  }
  const result = leidingSeedSchema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error(
      `Het bestand klopt niet: ${issue?.path.join(".") || "?"}: ${issue?.message}`,
    );
  }
  return result.data;
}
