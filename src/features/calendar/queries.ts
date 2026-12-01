import "server-only";

import { eq, gte, sql } from "drizzle-orm";
import { db } from "~/server/db/db";
import { events } from "~/server/db/schema";

/**
 * Events are entered as dates (no time), stored as midnight Brussels time.
 * "Upcoming" therefore means: ends (or starts) today or later in Brussels,
 * so an activity stays visible for the whole day it happens.
 */
const startOfTodayBrussels = sql`(date_trunc('day', now() at time zone 'Europe/Brussels') at time zone 'Europe/Brussels')`;
const lastDay = sql`coalesce(${events.endDate}, ${events.startDate})`;

const eventFields = {
  id: events.id,
  title: events.title,
  description: events.description,
  startDate: events.startDate,
  endDate: events.endDate,
  location: events.location,
  coverImageUrl: events.coverImageUrl,
  facebookEventUrl: events.facebookEventUrl,
  price: events.price,
  canSignUp: events.canSignUp,
  signUpDeadline: events.signUpDeadline,
};

export type UpcomingEvent = Awaited<
  ReturnType<typeof getUpcomingEvents>
>[number];

export async function getUpcomingEvents() {
  return await db
    .select(eventFields)
    .from(events)
    .where(gte(lastDay, startOfTodayBrussels))
    .orderBy(events.startDate)
    .limit(20);
}

export async function getEventById(id: number) {
  const [event] = await db
    .select({
      ...eventFields,
      isPast: sql<boolean>`${lastDay} < ${startOfTodayBrussels}`,
    })
    .from(events)
    .where(eq(events.id, id))
    .limit(1);
  return event ?? null;
}
