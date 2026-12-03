ALTER TABLE "chirohouthulst-website_age_groups" ADD COLUMN "leiding_photo_url" varchar(2000);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "role_since" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "birth_year" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "chiro_since" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "study" varchar(255);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "favorite_adventure" varchar(255);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "favorite_song" varchar(255);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_people" ADD COLUMN "fun_fact" text;