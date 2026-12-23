CREATE TABLE "chirohouthulst-website_photos" (
	"id" serial PRIMARY KEY NOT NULL,
	"url" varchar(2000) NOT NULL,
	"alt" varchar(255) DEFAULT '' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "photo_url" varchar(2000);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "mascot_name" varchar(100);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "mascot_image_url" varchar(2000);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "show_cover" boolean DEFAULT true NOT NULL;