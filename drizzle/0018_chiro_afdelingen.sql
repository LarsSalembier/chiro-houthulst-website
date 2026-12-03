ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "afdeling" varchar(20);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "first_grade" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "last_grade" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "info_url" varchar(2000);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "active" boolean DEFAULT true NOT NULL;