import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "~/env";
import * as schema from "./schema";

/**
 * Cache the database connection in development. This avoids creating a new connection on every HMR
 * update.
 */
const globalForDb = globalThis as unknown as {
  postgresConnection: postgres.Sql | undefined;
};

// shortcut: infer:true keeps v3 Date/bool typing until we audit timestamptz casts
const postgresConnection =
  globalForDb.postgresConnection ??
  postgres(env.POSTGRES_URL, {
    infer: true,
    // Give up on an unreachable database after 10s instead of 30s, so the
    // last good page or an error shows quickly. Slow queries stop after 15s
    // through the role's statement_timeout (migration 0030).
    connect_timeout: 10,
  });
if (env.NODE_ENV !== "production")
  globalForDb.postgresConnection = postgresConnection;

export const db = drizzle(postgresConnection, { schema });

export type DatabaseType = typeof db;
export type TransactionType = Parameters<
  Parameters<DatabaseType["transaction"]>[0]
>[0];
