import { rethrowIfUnavailable } from "~/server/db/errors";

export type Settled<T> = { ok: true; data: T } | { ok: false };

/**
 * Lets one failing section (e.g. the calendar) show its own error state
 * instead of taking down the whole page. A database that's down or
 * unreachable fails the page instead: then Next.js keeps serving its last
 * good version (see isDatabaseUnavailable).
 */
export async function settle<T>(
  promise: Promise<T>,
  label: string,
): Promise<Settled<T>> {
  try {
    return { ok: true, data: await promise };
  } catch (error) {
    rethrowIfUnavailable(error, label);
    return { ok: false };
  }
}
