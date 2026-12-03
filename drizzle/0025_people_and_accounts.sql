CREATE TABLE "chirohouthulst-website_accounts" (
	"clerk_user_id" varchar(64) PRIMARY KEY NOT NULL,
	"person_id" integer,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"is_site_admin" boolean DEFAULT false NOT NULL,
	"name" varchar(100),
	"email" varchar(255),
	"image_url" varchar(2000),
	"last_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_people" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"phone" varchar(30),
	"email" varchar(255),
	"photo_url" varchar(2000),
	"note" varchar(255),
	"role" varchar(20),
	"is_admin" boolean DEFAULT false NOT NULL,
	"can_edit_afdeling" boolean DEFAULT true NOT NULL,
	"can_manage_calendar" boolean DEFAULT false NOT NULL,
	"can_manage_rentals" boolean DEFAULT false NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "chirohouthulst-website_person_age_groups" (
	"person_id" integer NOT NULL,
	"age_group_id" integer NOT NULL,
	CONSTRAINT "chirohouthulst-website_person_age_groups_person_id_age_group_id_pk" PRIMARY KEY("person_id","age_group_id")
);
--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_accounts" ADD CONSTRAINT "chirohouthulst-website_accounts_person_id_chirohouthulst-website_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."chirohouthulst-website_people"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_person_age_groups" ADD CONSTRAINT "chirohouthulst-website_person_age_groups_person_id_chirohouthulst-website_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."chirohouthulst-website_people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chirohouthulst-website_person_age_groups" ADD CONSTRAINT "chirohouthulst-website_person_age_groups_age_group_id_chirohouthulst-website_age_groups_id_fk" FOREIGN KEY ("age_group_id") REFERENCES "public"."chirohouthulst-website_age_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Hoofdleiding and VB move from their own tables into people (old tables stay for older deploys).
INSERT INTO "chirohouthulst-website_people" ("name", "phone", "email", "note", "role", "order")
SELECT "name", "phone", "email", "note", 'hoofdleiding', "order" FROM "chirohouthulst-website_main_leaders";
--> statement-breakpoint
INSERT INTO "chirohouthulst-website_people" ("name", "phone", "email", "note", "role", "order")
SELECT "name", "phone", "email", "note", 'vb', "order" FROM "chirohouthulst-website_vbs";
--> statement-breakpoint
-- Leiding written on an afdeling becomes a person leading that afdeling.
INSERT INTO "chirohouthulst-website_people" ("name", "phone", "role")
SELECT DISTINCT l->>'name', NULLIF(l->>'phone', ''), 'leiding'
FROM "chirohouthulst-website_age_groups" g, jsonb_array_elements(g."leaders") l
WHERE COALESCE(l->>'name', '') <> '';
--> statement-breakpoint
INSERT INTO "chirohouthulst-website_person_age_groups" ("person_id", "age_group_id")
SELECT DISTINCT p."id", g."id"
FROM "chirohouthulst-website_age_groups" g, jsonb_array_elements(g."leaders") l
JOIN "chirohouthulst-website_people" p ON p."name" = l->>'name' AND p."role" = 'leiding';
