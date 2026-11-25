import { sql } from "drizzle-orm";
import {
  integer,
  pgTableCreator,
  serial,
  timestamp,
  varchar,
  boolean,
  text,
  doublePrecision,
} from "drizzle-orm/pg-core";

export const MAX_STRING_LENGTH = 255;
export const MAX_NAME_LENGTH = 100;
export const MAX_URL_LENGTH = 2000;
export const MAX_EVENT_TITLE_LENGTH = 100;
export const MAX_EVENT_LOCATION_LENGTH = MAX_STRING_LENGTH;

export const createTable = pgTableCreator(
  (name) => `chirohouthulst-website_${name}`,
);

/**
 * Evenementen die door de Chiro georganiseerd worden.
 */
export const events = createTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: MAX_EVENT_TITLE_LENGTH }).notNull(),
  description: text("description"),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),
  location: varchar("location", { length: MAX_EVENT_LOCATION_LENGTH }),
  facebookEventUrl: varchar("facebook_event_url", {
    length: MAX_URL_LENGTH,
  }).unique(),
  price: doublePrecision("price"),
  canSignUp: boolean("can_sign_up").default(false).notNull(),
  signUpDeadline: timestamp("sign_up_deadline", { withTimezone: true }),
  coverImageUrl: varchar("cover_image_url", { length: MAX_URL_LENGTH }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

export const mainLeaders = createTable("main_leaders", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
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
  price: doublePrecision("price").notNull(),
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
