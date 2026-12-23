-- Time limits for the website's database user, the usual guard for a
-- serverless app: a query that hangs (a lock, an overloaded database)
-- stops after 15s instead of holding a page until the function times out,
-- and a transaction left open is closed after 30s. They apply to new
-- connections of this user, also through the pooler.
ALTER ROLE CURRENT_USER SET statement_timeout = '15s';--> statement-breakpoint
ALTER ROLE CURRENT_USER SET idle_in_transaction_session_timeout = '30s';
