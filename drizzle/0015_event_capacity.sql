ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "capacity" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "is_full" boolean DEFAULT false NOT NULL;