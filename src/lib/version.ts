/**
 * The version of a row an editor opened: its updatedAt, as text. Sent with
 * a save so it can't silently overwrite someone else's (concurrency.ts).
 */
export type Version = string | null;

export const versionOf = (
  updatedAt: Date | string | null | undefined,
): Version => (updatedAt ? new Date(updatedAt).toISOString() : null);
