import "server-only";

import { sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { ActionError } from "~/lib/action-error";
import type { Version } from "~/lib/version";
import { isDatabaseUnavailable } from "~/server/db/errors";

/**
 * Two people editing the same thing: the second save shouldn't silently
 * overwrite the first. An editor sends the version it opened (the row's
 * updatedAt) along with its save; the update only goes through when the row
 * is still at that version, else the save fails as a "conflict" and the
 * editor offers to load the newest version (see errorToast).
 */
export type { Version } from "~/lib/version";

/**
 * Condition for the update: still the version the editor opened, to the
 * millisecond (what a JavaScript date holds). No version given: no check,
 * for callers that don't track one.
 */
export function stillAt(
  column: PgColumn,
  version: Version | undefined,
): SQL | undefined {
  if (version === undefined) return undefined;
  return version === null
    ? sql`${column} is null`
    : sql`date_trunc('milliseconds', ${column}) = ${version}::timestamptz`;
}

/** An update that matched nothing: changed (or deleted) in the meantime. */
export function changedMeanwhile(): never {
  throw new ActionError("conflict");
}

/**
 * For actions that turn their own failures into a form message: let the
 * ones the editor shows itself through (conflict, logged out…), and a
 * database that's down as "unavailable".
 */
export function rethrowForEditor(error: unknown) {
  if (error instanceof ActionError) throw error;
  if (isDatabaseUnavailable(error)) throw new ActionError("unavailable");
}
