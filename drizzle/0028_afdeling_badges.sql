ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "badge_url" varchar(2000);--> statement-breakpoint
-- The official badges and mascots were filled in by the code; they are now
-- data, editable per afdeling. Only fills what is still empty.
UPDATE "chirohouthulst-website_age_groups"
SET "badge_url" = '/chiro/afdelingsteken-' || "afdeling" || '.png'
WHERE "badge_url" IS NULL
  AND "afdeling" IN ('ribbels', 'speelclub', 'rakwis', 'titos', 'ketis', 'aspis');--> statement-breakpoint
UPDATE "chirohouthulst-website_age_groups"
SET "mascot_name" = CASE "afdeling"
    WHEN 'ribbels' THEN 'Rupsje Ribbel'
    WHEN 'speelclub' THEN 'Flupje Mazzel'
    WHEN 'rakwis' THEN 'Sjoepap'
    WHEN 'titos' THEN 'Flamm en Spetter'
    WHEN 'ketis' THEN 'Bo Bever'
    WHEN 'aspis' THEN 'Freek De Egel'
  END
WHERE "mascot_name" IS NULL
  AND "afdeling" IN ('ribbels', 'speelclub', 'rakwis', 'titos', 'ketis', 'aspis');
