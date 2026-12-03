ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "parent_id" integer;--> statement-breakpoint
-- Parts that were linked implicitly (same afdeling, one gender) get their parent.
UPDATE "chirohouthulst-website_age_groups" AS part
SET "parent_id" = whole."id"
FROM "chirohouthulst-website_age_groups" AS whole
WHERE part."parent_id" IS NULL
  AND part."gender" IS NOT NULL
  AND part."afdeling" IS NOT NULL
  AND part."afdeling" <> 'andere'
  AND whole."afdeling" = part."afdeling"
  AND whole."gender" IS NULL
  AND whole."id" <> part."id";
