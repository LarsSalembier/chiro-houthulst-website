-- Custom SQL migration file, put your code below! --
-- The Chiroheem becomes the home location; its address used to live in code.
INSERT INTO "chirohouthulst-website_locations" ("name", "street", "postal_code", "city", "directions", "is_home", "order")
SELECT 'Chiroheem', 'Jonkershovestraat 101S', '8650', 'Houthulst', 'De ingang is rechts van de Carrefour.', true, 0
WHERE NOT EXISTS (SELECT 1 FROM "chirohouthulst-website_locations" WHERE "is_home");
--> statement-breakpoint
UPDATE "chirohouthulst-website_events"
SET "prices" = jsonb_build_array(jsonb_build_object('label', NULL, 'amount', "price"))
WHERE "price" IS NOT NULL AND "prices" = '[]'::jsonb;
--> statement-breakpoint
UPDATE "chirohouthulst-website_events"
SET "links" = jsonb_build_array(jsonb_build_object('label', 'Facebook-evenement', 'url', "facebook_event_url"))
WHERE "facebook_event_url" IS NOT NULL AND "facebook_event_url" <> '' AND "links" = '[]'::jsonb;
--> statement-breakpoint
UPDATE "chirohouthulst-website_events"
SET "registration" = 'required'
WHERE "can_sign_up" AND "registration" = 'none';
