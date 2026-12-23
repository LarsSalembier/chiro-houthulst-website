ALTER TABLE "chirohouthulst-website_tent_rentals" ADD COLUMN "category" varchar(20) DEFAULT 'tent' NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_tent_rentals" ADD COLUMN "price_unit" varchar(40);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_tent_rentals" ADD COLUMN "deposit" double precision;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_tent_rentals" ADD COLUMN "size" varchar(100);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_tent_rentals" ADD COLUMN "capacity" integer;