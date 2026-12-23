/**
 * Writes the seed: locations, afdelingen, this year's leiding, the gallery
 * and the Chirojaar's calendar.
 *
 * - "reset" (pnpm db:seed, and deploys while SEED_ON_DEPLOY is "reset")
 *   makes the database exactly the seed: it first clears everything except
 *   the accounts (logins, websitebeheerder) and the people they're linked
 *   to, then writes the seed.
 * - "production" (Websitebeheer → Onderhoud, site admin only) never deletes
 *   and never overwrites what someone filled in: it adds what is missing.
 *
 * The leiding comes from a seed file that is never committed (see
 * leiding.ts); without it, that part is skipped.
 *
 * Imports use .ts paths so plain Node can run this file too.
 */
import {
  and,
  eq,
  inArray,
  isNotNull,
  isNull,
  ne,
  notInArray,
  or,
} from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "../db/schema.ts";
import {
  AGE_GROUPS,
  GALLERY,
  LOCATIONS,
  PARENTS,
  UPLOADS,
  at,
  calendarSeed,
  plus,
} from "./calendar.ts";
import { AFDELING_EXTRAS } from "../../features/age-groups/official.ts";
import type { LeidingSeed } from "./leiding.ts";
import { SETTINGS_SEED } from "./settings.ts";

const {
  ageGroups,
  eventAgeGroups,
  eventExceptions,
  events,
  locations,
  people,
  personAgeGroups,
  photos,
  siteSettings,
} = schema;

export type SeedDb = PostgresJsDatabase<typeof schema>;
export type SeedMode = "reset" | "production";
export type SeedPart =
  "algemeen" | "afdelingen" | "leiding" | "locaties" | "galerij" | "kalender";
export const SEED_PARTS: SeedPart[] = [
  "algemeen",
  "afdelingen",
  "leiding",
  "locaties",
  "galerij",
  "kalender",
];

export type SeedReport = Partial<Record<SeedPart, string>>;

const SETTINGS_KEY = "site";

export async function runSeed(
  db: SeedDb,
  {
    mode,
    parts = SEED_PARTS,
    day,
    leiding,
  }: {
    mode: SeedMode;
    parts?: SeedPart[];
    /** The leidingsploeg (from the uncommitted seed file). */
    leiding?: LeidingSeed;
    /** Seed the Chirojaar of this day ("YYYY-MM-DD"); default today. */
    day?: string;
  },
): Promise<SeedReport> {
  // Reset: the seed is the truth, overwriting what is there.
  const dev = mode === "reset";
  const report: SeedReport = {};
  const want = (part: SeedPart) =>
    parts.includes(part) && (part !== "leiding" || Boolean(leiding));
  if (parts.includes("leiding") && !leiding) {
    report.leiding = "overgeslagen: geen leidingsbestand";
  }

  return db.transaction(async (tx) => {
    // --- Reset: clear everything first ----------------------------------
    // Accounts stay (and the people they're linked to), so nobody is locked
    // out of Websitebeheer. Exceptions and links go with their rows.
    if (dev) {
      await tx.delete(events).where(isNotNull(events.id));
      await tx.delete(photos).where(isNotNull(photos.id));
      await tx
        .delete(schema.tentRentals)
        .where(isNotNull(schema.tentRentals.id));
      await tx
        .delete(schema.tentRentalTerms)
        .where(isNotNull(schema.tentRentalTerms.id));
      await tx
        .delete(schema.mainLeaders)
        .where(isNotNull(schema.mainLeaders.id));
      await tx.delete(schema.vbs).where(isNotNull(schema.vbs.id));
      await tx.delete(siteSettings).where(isNotNull(siteSettings.key));
      await tx.delete(locations).where(isNotNull(locations.id));
      const linked = (
        await tx
          .select({ personId: schema.accounts.personId })
          .from(schema.accounts)
          .where(isNotNull(schema.accounts.personId))
      ).flatMap((a) => (a.personId ? [a.personId] : []));
      await tx
        .delete(people)
        .where(
          linked.length > 0
            ? notInArray(people.id, linked)
            : isNotNull(people.id),
        );
      await tx.delete(ageGroups).where(isNotNull(ageGroups.id));
    }

    // --- General settings -----------------------------------------------
    // Contact details, socials, homepage and insurance copy. Empty seed
    // values are skipped, so they never wipe what another part set.
    if (parts.includes("algemeen")) {
      const [row] = await tx
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, SETTINGS_KEY))
        .limit(1);
      const stored = (row?.value ?? {}) as Record<string, unknown>;
      const isEmpty = (v: unknown) =>
        v === undefined ||
        v === null ||
        v === "" ||
        (Array.isArray(v) && v.length === 0);
      const seed: Record<string, unknown> = {
        ...SETTINGS_SEED,
        ...(leiding?.phone && { phone: leiding.phone }),
      };
      const fill = Object.fromEntries(
        Object.entries(seed).filter(
          ([key, value]) => !isEmpty(value) && (dev || isEmpty(stored[key])),
        ),
      );
      const next = { ...stored, ...fill };
      if (row) {
        await tx
          .update(siteSettings)
          .set({ value: next, updatedAt: new Date() })
          .where(eq(siteSettings.key, SETTINGS_KEY));
      } else {
        await tx
          .insert(siteSettings)
          .values({ key: SETTINGS_KEY, value: next });
      }
      const count = Object.keys(fill).length;
      report.algemeen = dev
        ? `${count} velden gezet`
        : count > 0
          ? `${count} lege velden ingevuld`
          : "alles stond al ingevuld";
    }

    // --- Locations ------------------------------------------------------
    const locationIds: Record<string, number> = {};
    const existingLocations = await tx.select().from(locations);
    const hasHome = existingLocations.some((l) => l.isHome);
    let addedLocations = 0;
    for (const [index, l] of LOCATIONS.entries()) {
      const found = existingLocations.find((x) => x.name === l.name);
      const values = {
        name: l.name,
        street: l.street ?? null,
        postalCode: l.postalCode ?? null,
        city: l.city ?? null,
        directions: l.directions ?? null,
        description: l.description ?? null,
        isHome: dev ? (l.isHome ?? false) : !hasHome && (l.isHome ?? false),
        order: index,
      };
      if (found) {
        locationIds[l.name] = found.id;
        if (dev && want("locaties")) {
          if (l.isHome) {
            await tx
              .update(locations)
              .set({ isHome: false })
              .where(eq(locations.isHome, true));
          }
          await tx
            .update(locations)
            .set(values)
            .where(eq(locations.id, found.id));
        }
      } else if (want("locaties") || want("kalender")) {
        const [row] = await tx.insert(locations).values(values).returning();
        locationIds[l.name] = row!.id;
        addedLocations++;
      }
    }
    if (want("locaties")) report.locaties = `${addedLocations} toegevoegd`;

    // --- Afdelingen -----------------------------------------------------
    const groupRows = new Map<string, schema.AgeGroup>();
    for (const g of await tx.select().from(ageGroups)) groupRows.set(g.name, g);
    if (want("afdelingen") || want("leiding")) {
      let added = 0;
      for (const [index, g] of AGE_GROUPS.entries()) {
        const found = groupRows.get(g.name);
        const parent = g.gender ? groupRows.get(PARENTS[g.afdeling]!) : null;
        // Its place in the Chiro this year; what the afdeling is like
        // (text, photos, mascot) is only set when still empty.
        const structure = {
          afdeling: g.afdeling as schema.AgeGroup["afdeling"],
          gender: g.gender,
          firstGrade: g.firstGrade,
          lastGrade: g.lastGrade,
          parentId: parent?.id ?? null,
          active: g.active,
          order: index,
        };
        const team = leiding?.teamPhotos[g.name];
        const official =
          AFDELING_EXTRAS[g.afdeling as keyof typeof AFDELING_EXTRAS];
        const looks = {
          color: dev ? g.color : (found?.color ?? g.color),
          badgeUrl: found?.badgeUrl ?? official?.badge ?? null,
          mascotName: found?.mascotName ?? official?.mascot ?? null,
          leidingPhotoUrl:
            dev || !found?.leidingPhotoUrl
              ? team
                ? team
                : (found?.leidingPhotoUrl ?? null)
              : found.leidingPhotoUrl,
        };
        if (found) {
          const [row] = await tx
            .update(ageGroups)
            .set({
              ...(want("afdelingen") ? structure : {}),
              ...looks,
              updatedAt: new Date(),
            })
            .where(eq(ageGroups.id, found.id))
            .returning();
          groupRows.set(g.name, row!);
        } else {
          const [row] = await tx
            .insert(ageGroups)
            .values({ name: g.name, ...structure, ...looks })
            .returning();
          groupRows.set(g.name, row!);
          added++;
        }
      }
      // Locally, groups the seed doesn't know (Aspi jongens…) go away.
      if (dev && want("afdelingen")) {
        const known = AGE_GROUPS.map((g) => g.name);
        await tx.delete(ageGroups).where(notInArray(ageGroups.name, known));
        for (const name of groupRows.keys()) {
          if (!known.includes(name)) groupRows.delete(name);
        }
      }
      if (want("afdelingen")) {
        const running = AGE_GROUPS.filter((g) => g.active).map((g) => g.name);
        report.afdelingen = `${running.join(", ")} lopen dit jaar${added ? ` (${added} nieuw)` : ""}`;
      }
    }

    /** Group ids by name; a group that runs split means its parts. */
    const resolveGroups = (names: string[]) =>
      names.flatMap((name) => {
        const group = groupRows.get(name);
        if (!group) return [];
        if (group.active) return [group.id];
        const parts = [...groupRows.values()].filter(
          (g) => g.parentId === group.id && g.active,
        );
        return parts.length > 0 ? parts.map((g) => g.id) : [group.id];
      });

    // --- Leiding --------------------------------------------------------
    if (want("leiding") && leiding) {
      const year = leiding.year;
      let added = 0;
      let updated = 0;
      for (const [index, p] of leiding.people.entries()) {
        const [found] = await tx
          .select()
          .from(people)
          .where(eq(people.name, p.name))
          .limit(1);
        const kaartje = {
          phone: p.phone || null,
          email: p.email || null,
          photoUrl: p.photo ?? null,
          birthYear: p.age ? year - p.age : null,
          chiroSince: p.chiroYear ? year - p.chiroYear + 1 : null,
          roleSince: p.roleYear ? year - p.roleYear + 1 : null,
          study: p.study ?? null,
          favoriteAdventure: p.adventure ?? null,
          favoriteSong: p.song ?? null,
          funFact: p.fact ?? null,
        };
        // Locally the file is the truth. Production only fills what is
        // still empty, and never clears what the file doesn't know.
        const fill = Object.fromEntries(
          Object.entries(kaartje).filter(
            ([key, value]) =>
              dev ||
              (value !== null &&
                (!found || found[key as keyof typeof kaartje] === null)),
          ),
        );
        const values = { ...fill, role: p.role, active: true, order: index };
        let id: number;
        if (found) {
          await tx
            .update(people)
            .set({ ...values, updatedAt: new Date() })
            .where(eq(people.id, found.id));
          id = found.id;
          updated++;
        } else {
          const [row] = await tx
            .insert(people)
            .values({ name: p.name, ...values })
            .returning();
          id = row!.id;
          added++;
        }
        await tx
          .delete(personAgeGroups)
          .where(eq(personAgeGroups.personId, id));
        const groupIds = [...new Set(resolveGroups(p.groups))];
        if (groupIds.length > 0) {
          await tx
            .insert(personAgeGroups)
            .values(
              groupIds.map((ageGroupId) => ({ personId: id, ageGroupId })),
            );
        }
      }

      // Leiding and hoofdleiding not on this year's list stop (kept for
      // their accounts and history). VB stay: they aren't on the kaartjes.
      const names = leiding.people.map((p) => p.name);
      const stopped = await tx
        .update(people)
        .set({ active: false, updatedAt: new Date() })
        .where(
          and(
            eq(people.active, true),
            inArray(people.role, ["leiding", "hoofdleiding"]),
            notInArray(people.name, names),
          ),
        )
        .returning({ id: people.id });

      // Locally, people the seed doesn't know (old demo names) go away,
      // unless they have a login or are VB (not on the kaartjes).
      let removed = 0;
      if (dev) {
        const linked = (
          await tx
            .select({ personId: schema.accounts.personId })
            .from(schema.accounts)
            .where(isNotNull(schema.accounts.personId))
        ).flatMap((a) => (a.personId ? [a.personId] : []));
        const gone = await tx
          .delete(people)
          .where(
            and(
              notInArray(people.name, names),
              or(isNull(people.role), ne(people.role, "vb")),
              linked.length > 0 ? notInArray(people.id, linked) : undefined,
            ),
          )
          .returning({ id: people.id });
        removed = gone.length;
      }

      // The hoofdleiding photo, unless one was chosen already.
      const [row] = await tx
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, SETTINGS_KEY))
        .limit(1);
      const value = (row?.value ?? {}) as Record<string, unknown>;
      const fill = {
        ...(leiding.hoofdleidingPhoto &&
          (dev || !value.hoofdleidingPhoto) && {
            hoofdleidingPhoto: leiding.hoofdleidingPhoto,
          }),
      };
      if (Object.keys(fill).length > 0) {
        const next = { ...value, ...fill };
        if (row) {
          await tx
            .update(siteSettings)
            .set({ value: next, updatedAt: new Date() })
            .where(eq(siteSettings.key, SETTINGS_KEY));
        } else {
          await tx
            .insert(siteSettings)
            .values({ key: SETTINGS_KEY, value: next });
        }
      }

      report.leiding = `${added} nieuw, ${updated} bijgewerkt${stopped.length ? `, ${stopped.length} niet meer actief` : ""}${removed ? `, ${removed} verwijderd` : ""}`;
    }

    // --- Gallery --------------------------------------------------------
    if (want("galerij")) {
      const wanted = [
        ...GALLERY.map(([id, alt, team]) => ({
          url: `${UPLOADS}${id}`,
          alt,
          team: team === "team",
        })),
        ...(leiding?.teamGallery ?? []).map(({ url, alt }) => ({
          url,
          alt,
          team: true,
        })),
      ];
      if (dev) await tx.delete(photos).where(isNotNull(photos.id));
      const have = new Set(
        (await tx.select({ url: photos.url }).from(photos)).map((p) => p.url),
      );
      const start = dev ? 0 : have.size;
      const add = wanted.filter((p) => !have.has(p.url));
      if (add.length > 0) {
        await tx.insert(photos).values(
          add.map((p, i) => ({
            url: p.url,
            alt: p.alt,
            order: start + i,
            // Leiding and hoofdleiding photos stay out of the carousel and
            // aren't used as covers: they're only there to pick from.
            inStrip: !p.team,
            asCover: !p.team,
          })),
        );
      }
      // Earlier seeds put them in the carousel: take them out again.
      const teamUrls = wanted.filter((p) => p.team).map((p) => p.url);
      if (teamUrls.length > 0) {
        await tx
          .update(photos)
          .set({ inStrip: false, asCover: false })
          .where(inArray(photos.url, teamUrls));
      }
      report.galerij = `${add.length} foto's toegevoegd`;
    }

    // --- Calendar -------------------------------------------------------
    if (want("kalender")) {
      const { chirojaar, events: seedEvents } = calendarSeed(day);
      if (dev) await tx.delete(events).where(isNotNull(events.id));
      const existing = dev ? [] : await tx.select().from(events);
      const dayOf = (d: Date) =>
        d.toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" });
      let added = 0;
      let skipped = 0;
      for (const e of seedEvents) {
        const allDay = !e.time;
        const startDate = e.time ? at(e.day, e.time[0]) : at(e.day);
        // Production: never twice. A series counts as there when one with
        // the same title exists; others when the title and day match.
        const already = existing.some(
          (x) =>
            x.title === e.title &&
            (e.recurrence
              ? x.recurrence !== null
              : dayOf(x.startDate) === e.day),
        );
        if (already) {
          skipped++;
          continue;
        }
        let endDate: Date | null = null;
        if (allDay && e.endDay) endDate = at(e.endDay);
        if (e.time?.[1]) {
          const endDay =
            e.endDay ?? (e.time[1] <= e.time[0] ? plus(e.day, 1) : e.day);
          endDate = at(endDay, e.time[1]);
        }
        const registration = e.registration ?? "none";
        const links = e.links ?? [];
        const [row] = await tx
          .insert(events)
          .values({
            title: e.title,
            description: e.description ?? null,
            startDate,
            endDate,
            allDay,
            recurrence: e.recurrence ?? null,
            yieldsToEvents: e.yieldsToEvents ?? false,
            replacesRecurring: e.replacesRecurring ?? true,
            replacesWeekend: e.replacesWeekend ?? false,
            isSpecialSunday: e.specialSunday ?? false,
            isCamp: e.isCamp ?? false,
            status: e.cancelled ? "cancelled" : "confirmed",
            isPublished: true,
            locationId:
              typeof e.place === "string"
                ? (locationIds[e.place] ?? null)
                : null,
            location: typeof e.place === "object" ? e.place.text : null,
            prices: e.prices ?? [],
            registration,
            registrationInfo: e.registrationInfo ?? null,
            registrationUrl: e.registrationUrl ?? null,
            signUpDeadline: e.signUpDeadline ? at(e.signUpDeadline) : null,
            capacity: e.capacity ?? null,
            isFull: false,
            links,
            groupTimes: (e.groupTimes ?? []).map((t) => ({
              ageGroupIds: resolveGroups(t.groups),
              startTime: t.startTime,
              endTime: t.endTime,
            })),
            // Legacy columns, kept in sync like the app does.
            price: e.prices?.[0]?.amount ?? null,
            canSignUp: registration === "required",
            facebookEventUrl:
              links.find((l) => l.url.includes("facebook."))?.url ?? null,
          })
          .returning({ id: events.id });
        const groupIds = [...new Set(resolveGroups(e.groups ?? []))];
        if (groupIds.length > 0) {
          await tx
            .insert(eventAgeGroups)
            .values(
              groupIds.map((ageGroupId) => ({ eventId: row!.id, ageGroupId })),
            );
        }
        if (e.exceptions?.length) {
          await tx.insert(eventExceptions).values(
            e.exceptions.map((x) => ({
              eventId: row!.id,
              date: x.date,
              cancelled: x.cancelled,
              note: x.note,
            })),
          );
        }
        added++;
      }
      report.kalender = `Chirojaar ${chirojaar}–${chirojaar + 1}: ${added} toegevoegd${skipped ? `, ${skipped} stonden er al` : ""}`;
    }

    return report;
  });
}
