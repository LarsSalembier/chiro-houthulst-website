import { relations, sql } from "drizzle-orm";
import {
  integer,
  pgSchema,
  pgTableCreator,
  serial,
  timestamp,
  varchar,
  boolean,
  text,
  doublePrecision,
  jsonb,
  date,
  primaryKey,
  unique,
} from "drizzle-orm/pg-core";
import type { PgTableFn } from "drizzle-orm/pg-core";
import { DB_SCHEMA } from "./schema-name.ts";
import type { Afdeling } from "~/features/age-groups/chiro";
import type { AccountStatus, PersonRole } from "~/features/people/types";
import type { RentalCategory } from "~/features/tents/format";
import type {
  GroupLeader,
  GroupTimes,
  EventLink,
  EventPrice,
  EventRegistration,
  EventStatus,
  Gender,
  Recurrence,
} from "~/features/calendar/types";

export const MAX_STRING_LENGTH = 255;
export const MAX_NAME_LENGTH = 100;
export const MAX_URL_LENGTH = 2000;
export const MAX_EVENT_TITLE_LENGTH = 100;
export const MAX_EVENT_LOCATION_LENGTH = MAX_STRING_LENGTH;

const tableName = (name: string) => `chirohouthulst-website_${name}`;
const previewSchema = DB_SCHEMA === "public" ? undefined : pgSchema(DB_SCHEMA);

/**
 * Prefixes every table. Production lives in "public"; preview deployments get
 * the same tables in their own schema (see schema-name.ts). The cast keeps
 * the public-schema types, which are identical apart from the schema name.
 */
export const createTable: PgTableFn = previewSchema
  ? (((name: string, columns: never, extraConfig?: never) =>
      previewSchema.table(
        tableName(name),
        columns,
        extraConfig,
      )) as unknown as PgTableFn)
  : pgTableCreator(tableName);

/**
 * Leeftijdsgroepen (afdelingen). Events can target one or more of them.
 * Every field but the name is optional.
 */
export const ageGroups = createTable("age_groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: MAX_NAME_LENGTH }).notNull(),
  /** "#rrggbb" */
  color: varchar("color", { length: 7 }),
  /** @deprecated Use firstGrade/lastGrade. */
  minAge: integer("min_age"),
  /** @deprecated Use firstGrade/lastGrade. */
  maxAge: integer("max_age"),
  /**
   * Set on the parts of a split group (Tippers and Toppers → Tito's). A year
   * runs either the parent or its parts, never both.
   */
  parentId: integer("parent_id"),
  /** null: mixed. */
  gender: varchar("gender", { length: 10 }).$type<Gender>(),
  /** The official Chirojeugd Vlaanderen afdeling this group belongs to. */
  afdeling: varchar("afdeling", { length: 20 }).$type<Afdeling>(),
  /**
   * School years, -2 = 1ste kleuterklas … 0 = 3de kleuterklas,
   * 1–6 = leerjaar, 7–12 = 1ste–6de middelbaar. Birth years follow from it
   * per Chirojaar, so someone who repeats a year stays with their age.
   */
  firstGrade: integer("first_grade"),
  lastGrade: integer("last_grade"),
  description: text("description"),
  infoUrl: varchar("info_url", { length: MAX_URL_LENGTH }),
  /** A photo of the afdeling, for its page on the website. */
  photoUrl: varchar("photo_url", { length: MAX_URL_LENGTH }),
  /** The afdelingsteken (badge), shown when there is no photo. */
  badgeUrl: varchar("badge_url", { length: MAX_URL_LENGTH }),
  /** A group photo of this year's leiding of the afdeling. */
  leidingPhotoUrl: varchar("leiding_photo_url", { length: MAX_URL_LENGTH }),
  /** The afdelingsfiguur: "Rupsje Ribbel". */
  mascotName: varchar("mascot_name", { length: MAX_NAME_LENGTH }),
  mascotImageUrl: varchar("mascot_image_url", { length: MAX_URL_LENGTH }),
  /** Who leads this group this Chirojaar. */
  leaders: jsonb("leaders").$type<GroupLeader[]>().default([]).notNull(),
  /** Off: not used this Chirojaar (e.g. Tito's while Tippers and Toppers run). */
  active: boolean("active").default(true).notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type AgeGroup = typeof ageGroups.$inferSelect;
export type NewAgeGroup = typeof ageGroups.$inferInsert;

/**
 * Saved places events can pick instead of typing an address. The one with
 * `isHome` is the Chiroheem: its address is the one shown site-wide.
 */
export const locations = createTable("locations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: MAX_NAME_LENGTH }).notNull(),
  street: varchar("street", { length: MAX_STRING_LENGTH }),
  postalCode: varchar("postal_code", { length: 10 }),
  city: varchar("city", { length: MAX_NAME_LENGTH }),
  /** "De ingang is rechts van de Carrefour." */
  directions: text("directions"),
  /** What the place is: "Onze lokalen achter de Carrefour, met grasveld." */
  description: text("description"),
  /** Overrides the Google Maps search link built from the address. */
  mapsUrl: varchar("maps_url", { length: MAX_URL_LENGTH }),
  isHome: boolean("is_home").default(false).notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type Location = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;

/**
 * Evenementen die door de Chiro georganiseerd worden.
 *
 * All-day events store midnight Brussels time; `endDate` is then the last
 * day. Timed events store the exact start and end; the end may fall on the
 * next morning (a fuif) and still counts as one day.
 *
 * With `recurrence`, the row is a series: `startDate`/`endDate` are the
 * first occurrence, and `eventExceptions` cancels or changes single dates.
 *
 * Legacy columns (`price`, `canSignUp`, `facebookEventUrl`) are still written
 * for older deployments sharing this database; read the new ones instead.
 */
export const events = createTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: MAX_EVENT_TITLE_LENGTH }).notNull(),
  description: text("description"),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),
  allDay: boolean("all_day").default(true).notNull(),
  recurrence: jsonb("recurrence").$type<Recurrence>(),
  /** Series only: skip a date when another event replaces it that day. */
  yieldsToEvents: boolean("yields_to_events").default(false).notNull(),
  /** One-off events: replace yielding series (the Chirozondag) that day. */
  replacesRecurring: boolean("replaces_recurring").default(true).notNull(),
  /** Also replace them the rest of that weekend (a Saturday Al Dente cancels Sunday). */
  replacesWeekend: boolean("replaces_weekend").default(false).notNull(),
  /**
   * The activity is that day's Chirozondag in a special form (Carnaval,
   * Vriendjesdag), not something instead of it (Al Denté).
   */
  isSpecialSunday: boolean("is_special_sunday").default(false).notNull(),
  status: varchar("status", { length: 20 })
    .$type<EventStatus>()
    .default("confirmed")
    .notNull(),
  isPublished: boolean("is_published").default(true).notNull(),
  locationId: integer("location_id").references(() => locations.id, {
    onDelete: "set null",
  }),
  /** Free-text place, used when no saved location is picked. */
  location: varchar("location", { length: MAX_EVENT_LOCATION_LENGTH }),
  prices: jsonb("prices").$type<EventPrice[]>().default([]).notNull(),
  registration: varchar("registration", { length: 20 })
    .$type<EventRegistration>()
    .default("none")
    .notNull(),
  registrationInfo: text("registration_info"),
  registrationUrl: varchar("registration_url", { length: MAX_URL_LENGTH }),
  signUpDeadline: timestamp("sign_up_deadline", { withTimezone: true }),
  /** Maximum number of participants (or teams); shown, not enforced. */
  capacity: integer("capacity"),
  /** Set by hand when the places are gone: hides the sign-up button. */
  isFull: boolean("is_full").default(false).notNull(),
  links: jsonb("links").$type<EventLink[]>().default([]).notNull(),
  /** Other times for some groups: the Keti's and Aspi's stay until 18u. */
  groupTimes: jsonb("group_times").$type<GroupTimes[]>().default([]).notNull(),
  coverImageUrl: varchar("cover_image_url", { length: MAX_URL_LENGTH }),
  /** The camp: the homepage counts down to its start. */
  isCamp: boolean("is_camp").default(false).notNull(),
  /** False: no photo at all (not even one from the gallery). */
  showCover: boolean("show_cover").default(true).notNull(),
  /** @deprecated Use `links`. */
  facebookEventUrl: varchar("facebook_event_url", {
    length: MAX_URL_LENGTH,
  }),
  /** @deprecated Use `prices`. */
  price: doublePrecision("price"),
  /** @deprecated Use `registration`. */
  canSignUp: boolean("can_sign_up").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export const eventAgeGroups = createTable(
  "event_age_groups",
  {
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    ageGroupId: integer("age_group_id")
      .notNull()
      .references(() => ageGroups.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.eventId, table.ageGroupId] })],
);

/** One date of a series that is cancelled or differs from the rest. */
export const eventExceptions = createTable(
  "event_exceptions",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    /** The occurrence's original Brussels day, "YYYY-MM-DD". */
    date: date("date", { mode: "string" }).notNull(),
    cancelled: boolean("cancelled").default(false).notNull(),
    /** Afdelingen that have no Chiro this date (the rest still do). */
    excludedAgeGroupIds: jsonb("excluded_age_group_ids")
      .$type<number[]>()
      .default([])
      .notNull(),
    /** Shown publicly: "Kerstvakantie", "We spelen in de sporthal". */
    note: text("note"),
    title: varchar("title", { length: MAX_EVENT_TITLE_LENGTH }),
    /** "HH:MM" in Brussels time; replaces the series' time that day. */
    startTime: varchar("start_time", { length: 5 }),
    endTime: varchar("end_time", { length: 5 }),
    locationId: integer("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    location: varchar("location", { length: MAX_EVENT_LOCATION_LENGTH }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [unique().on(table.eventId, table.date)],
);

export type EventException = typeof eventExceptions.$inferSelect;

/** Site-wide settings editable in beheer, one JSON value per key. */
export const siteSettings = createTable("site_settings", {
  key: varchar("key", { length: 50 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export const eventsRelations = relations(events, ({ one, many }) => ({
  savedLocation: one(locations, {
    fields: [events.locationId],
    references: [locations.id],
  }),
  ageGroups: many(eventAgeGroups),
  exceptions: many(eventExceptions),
}));

export const eventAgeGroupsRelations = relations(eventAgeGroups, ({ one }) => ({
  event: one(events, {
    fields: [eventAgeGroups.eventId],
    references: [events.id],
  }),
  ageGroup: one(ageGroups, {
    fields: [eventAgeGroups.ageGroupId],
    references: [ageGroups.id],
  }),
}));

export const eventExceptionsRelations = relations(
  eventExceptions,
  ({ one }) => ({
    event: one(events, {
      fields: [eventExceptions.eventId],
      references: [events.id],
    }),
    savedLocation: one(locations, {
      fields: [eventExceptions.locationId],
      references: [locations.id],
    }),
  }),
);

export const mainLeaders = createTable("main_leaders", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: MAX_STRING_LENGTH }),
  /** "Voor tentverhuur", "Bel liefst na 18u" */
  note: varchar("note", { length: MAX_STRING_LENGTH }),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type MainLeader = typeof mainLeaders.$inferSelect;
export type NewMainLeader = typeof mainLeaders.$inferInsert;

export const vbs = createTable("vbs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: MAX_STRING_LENGTH }),
  /** "Voor tentverhuur", "Bel liefst na 18u" */
  note: varchar("note", { length: MAX_STRING_LENGTH }),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type VB = typeof vbs.$inferSelect;
export type NewVB = typeof vbs.$inferInsert;

export const tentRentals = createTable("tent_rentals", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: MAX_NAME_LENGTH }).notNull(),
  description: text("description"),
  /** What it is: a tent for now; room for other things to rent later. */
  category: varchar("category", { length: 20 })
    .$type<RentalCategory>()
    .default("tent")
    .notNull(),
  price: doublePrecision("price").notNull(),
  /** "per weekend", "per dag". */
  priceUnit: varchar("price_unit", { length: 40 }),
  /** Waarborg. */
  deposit: doublePrecision("deposit"),
  /** "6 × 12 m". */
  size: varchar("size", { length: 100 }),
  /** People it fits. */
  capacity: integer("capacity"),
  imageUrl: varchar("image_url", { length: MAX_URL_LENGTH }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type TentRental = typeof tentRentals.$inferSelect;
export type NewTentRental = typeof tentRentals.$inferInsert;

export const tentRentalTerms = createTable("tent_rental_terms", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  order: integer("order").notNull().default(0),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type TentRentalTerm = typeof tentRentalTerms.$inferSelect;
export type NewTentRentalTerm = typeof tentRentalTerms.$inferInsert;

/**
 * Photos of Chiro life: shown as a strip on the homepage and used as the
 * cover of activities that have none of their own.
 */
export const photos = createTable("photos", {
  id: serial("id").primaryKey(),
  url: varchar("url", { length: MAX_URL_LENGTH }).notNull(),
  alt: varchar("alt", { length: MAX_STRING_LENGTH }).notNull().default(""),
  order: integer("order").notNull().default(0),
  /** Shown in the photo strip on the homepage. */
  inStrip: boolean("in_strip").default(true).notNull(),
  /** May stand in as the cover of an activity without a photo. */
  asCover: boolean("as_cover").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type GalleryPhoto = typeof photos.$inferSelect;

/**
 * The people of the Chiro: hoofdleiding, VB and leiding. Shown on the
 * website (contact, afdelingen, the leiding per afdeling) and linked to login accounts.
 */
export const people = createTable("people", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: MAX_NAME_LENGTH }).notNull(),
  phone: varchar("phone", { length: 30 }),
  email: varchar("email", { length: MAX_STRING_LENGTH }),
  photoUrl: varchar("photo_url", { length: MAX_URL_LENGTH }),
  /** "Bel liefst na 18u", "Voor tentverhuur". */
  note: varchar("note", { length: MAX_STRING_LENGTH }),
  /** Their function this Chirojaar; null: helps out, no function. */
  role: varchar("role", { length: 20 }).$type<PersonRole>(),
  /** The Chirojaar (start year) they took up this function: "4de jaar hoofdleiding". */
  roleSince: integer("role_since"),
  /**
   * Their kaartje on the website. Years instead of ages, so "22 jaar" and
   * "18de jaar Chiro" grow by themselves every Chirojaar.
   */
  birthYear: integer("birth_year"),
  /** The Chirojaar (start year) of their first year in the Chiro. */
  chiroSince: integer("chiro_since"),
  study: varchar("study", { length: MAX_STRING_LENGTH }),
  favoriteAdventure: varchar("favorite_adventure", {
    length: MAX_STRING_LENGTH,
  }),
  favoriteSong: varchar("favorite_song", { length: MAX_STRING_LENGTH }),
  funFact: text("fun_fact"),
  /** Beheerder without being hoofdleiding or VB. */
  isAdmin: boolean("is_admin").default(false).notNull(),
  /** Leiding can edit their own afdeling (on unless taken away). */
  canEditAfdeling: boolean("can_edit_afdeling").default(true).notNull(),
  canManageCalendar: boolean("can_manage_calendar").default(false).notNull(),
  canManageRentals: boolean("can_manage_rentals").default(false).notNull(),
  /** Off: not in the Chiro this year (kept for history and accounts). */
  active: boolean("active").default(true).notNull(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type Person = typeof people.$inferSelect;

/** Which afdelingen someone leads. */
export const personAgeGroups = createTable(
  "person_age_groups",
  {
    personId: integer("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    ageGroupId: integer("age_group_id")
      .notNull()
      .references(() => ageGroups.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.personId, table.ageGroupId] })],
);

/**
 * A login (Clerk user). New accounts wait until the hoofdleiding links them
 * to a person; one person can have several accounts.
 */
export const accounts = createTable("accounts", {
  clerkUserId: varchar("clerk_user_id", { length: 64 }).primaryKey(),
  personId: integer("person_id").references(() => people.id, {
    onDelete: "set null",
  }),
  status: varchar("status", { length: 20 })
    .$type<AccountStatus>()
    .default("pending")
    .notNull(),
  /** The website's own maintainer: all rights, not part of the Chiro. */
  isSiteAdmin: boolean("is_site_admin").default(false).notNull(),
  name: varchar("name", { length: MAX_NAME_LENGTH }),
  email: varchar("email", { length: MAX_STRING_LENGTH }),
  imageUrl: varchar("image_url", { length: MAX_URL_LENGTH }),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export type Account = typeof accounts.$inferSelect;
