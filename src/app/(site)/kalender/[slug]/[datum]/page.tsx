/** One date of a series: /kalender/chirozondag-2026/2026-12-06. */
export { default, generateMetadata } from "../page";

/**
 * Re-render hourly, for what depends on the date (the next Sunday, the
 * camp countdown). Edits show at once anyway, and the data comes from the
 * content cache, so this costs no database queries.
 */
export const revalidate = 3600;
