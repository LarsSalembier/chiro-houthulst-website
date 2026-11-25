-- Drop members portal / work-year / unused tables and enums.
-- Data is intentionally discarded.

DROP TABLE IF EXISTS "chirohouthulst-website_event_registrations" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_event_groups" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_yearly_memberships" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_members_parents" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_medical_information" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_emergency_contacts" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_parents" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_members" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_sponsorship_agreements" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_sponsors" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_groups" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_work_years" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_addresses" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "chirohouthulst-website_audit_logs" CASCADE;--> statement-breakpoint
DROP TYPE IF EXISTS "public"."gender";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."payment_method";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."event_type";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."relationship";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."audit_action";--> statement-breakpoint
DROP TYPE IF EXISTS "public"."table_name";
