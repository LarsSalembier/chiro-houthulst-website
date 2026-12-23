/**
 * Whether an error means the database can't be used right now (down,
 * unreachable, wrong password, too busy, too slow), as opposed to a bug or
 * bad data. Drizzle wraps the driver's error in `cause`, so this walks the
 * chain; an AggregateError (all addresses refused) is checked per error.
 *
 * Pages rethrow these instead of showing an empty site: Next.js then keeps
 * serving the last good version, and only without one shows the error page.
 */
const NETWORK_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  // postgres.js
  "CONNECT_TIMEOUT",
  "CONNECTION_CLOSED",
  "CONNECTION_ENDED",
  "CONNECTION_DESTROYED",
]);

/** Postgres SQLSTATE classes and codes that mean "not now", not "wrong". */
const UNAVAILABLE_SQLSTATE = [
  /^08/, // connection exception
  /^28/, // invalid authorization (e.g. the password changed)
  /^53/, // insufficient resources (too many connections, disk full)
  /^57P0[1-4]$/, // shutdown, crash, cannot connect now
  /^57014$/, // query cancelled: statement_timeout
  /^3D000$/, // database does not exist
];

export function isDatabaseUnavailable(error: unknown, depth = 0): boolean {
  if (!error || typeof error !== "object" || depth > 5) return false;
  const { code, cause, errors } = error as {
    code?: unknown;
    cause?: unknown;
    errors?: unknown;
  };
  if (typeof code === "string") {
    if (NETWORK_CODES.has(code)) return true;
    if (UNAVAILABLE_SQLSTATE.some((pattern) => pattern.test(code))) return true;
  }
  if (
    Array.isArray(errors) &&
    errors.some((e) => isDatabaseUnavailable(e, depth + 1))
  )
    return true;
  return isDatabaseUnavailable(cause, depth + 1);
}

/**
 * For "nice to have" data (the Sunday hours in a sentence…): a broken
 * database still fails the page, anything else falls back quietly.
 */
export function rethrowIfUnavailable(error: unknown, label: string) {
  if (isDatabaseUnavailable(error)) throw error;
  console.error(`Loading ${label} failed:`, error);
}
