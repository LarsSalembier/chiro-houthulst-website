export type Settled<T> = { ok: true; data: T } | { ok: false };

/**
 * Lets one failing section (e.g. the calendar) show its own error state
 * instead of taking down the whole page.
 */
export async function settle<T>(
  promise: Promise<T>,
  label: string,
): Promise<Settled<T>> {
  try {
    return { ok: true, data: await promise };
  } catch (error) {
    console.error(`Failed to load ${label}:`, error);
    return { ok: false };
  }
}
