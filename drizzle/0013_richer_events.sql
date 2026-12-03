CREATE TABLE "chirohouthulst-website_age_groups" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"color" varchar(7),
	"min_age" integer,
	"max_age" integer,
	"gender" varchar(10),
	"description" text,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_event_age_groups" (
	"event_id" integer NOT NULL,
	"age_group_id" integer NOT NULL,
	CONSTRAINT "chirohouthulst-website_event_age_groups_event_id_age_group_id_pk" PRIMARY KEY("event_id","age_group_id")
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_event_exceptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"date" date NOT NULL,
	"cancelled" boolean DEFAULT false NOT NULL,
	"note" text,
	"title" varchar(100),
	"start_time" varchar(5),
	"end_time" varchar(5),
	"location_id" integer,
	"location" varchar(255),
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp with time zone,
	CONSTRAINT "chirohouthulst-website_event_exceptions_event_id_date_unique" UNIQUE("event_id","date")
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"street" varchar(255),
	"postal_code" varchar(10),
	"city" varchar(100),
	"directions" text,
	"maps_url" varchar(2000),
	"is_home" boolean DEFAULT false NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_site_settings" (
	"key" varchar(50) PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" DROP CONSTRAINT "chirohouthulst-website_events_facebook_event_url_unique";--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "all_day" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "recurrence" jsonb;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "yields_to_events" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "replaces_recurring" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "status" varchar(20) DEFAULT 'confirmed' NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "is_published" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "location_id" integer;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "prices" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "registration" varchar(20) DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "registration_info" text;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "registration_url" varchar(2000);--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD COLUMN "links" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_event_age_groups" ADD CONSTRAINT "chirohouthulst-website_event_age_groups_event_id_chirohouthulst-website_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."chirohouthulst-website_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_event_age_groups" ADD CONSTRAINT "chirohouthulst-website_event_age_groups_age_group_id_chirohouthulst-website_age_groups_id_fk" FOREIGN KEY ("age_group_id") REFERENCES "public"."chirohouthulst-website_age_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_event_exceptions" ADD CONSTRAINT "chirohouthulst-website_event_exceptions_event_id_chirohouthulst-website_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."chirohouthulst-website_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_event_exceptions" ADD CONSTRAINT "chirohouthulst-website_event_exceptions_location_id_chirohouthulst-website_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."chirohouthulst-website_locations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_events" ADD CONSTRAINT "chirohouthulst-website_events_location_id_chirohouthulst-website_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."chirohouthulst-website_locations"("id") ON DELETE set null ON UPDATE no action;