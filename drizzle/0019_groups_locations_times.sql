ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "leaders" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "group_times" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_locations" ADD COLUMN "description" text;