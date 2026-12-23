/**
 * What a deploy (production and previews) does with the seed, right after
 * the migrations. See scripts/seed-on-deploy.ts and docs/seeding.md.
 *
 * - "reset": every deploy makes the database exactly the seed again:
 *   everything is cleared (except accounts) and rewritten. For before the
 *   site goes live, when the seed is the truth.
 * - "fill": only adds what is missing, and only when the leidingsbestand
 *   changed (like Websitebeheer → Onderhoud). Edits stay.
 * - "off": deploys don't touch the data.
 *
 * Going live: change this to "fill" or "off" and deploy.
 */
export const SEED_ON_DEPLOY: "reset" | "fill" | "off" = "reset";
