import { clerkClient } from "@clerk/nextjs/server";
import { sql } from "drizzle-orm";
import { db } from "~/server/db/db";

export type ServiceStatus = {
  database: "ok" | "down";
  login: "ok" | "down";
};

/** A check that answers within 4s, or counts as down. */
async function check(probe: () => Promise<unknown>) {
  try {
    await Promise.race([
      probe(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("timeout")), 4000),
      ),
    ]);
    return "ok" as const;
  } catch (error) {
    console.error("Status check failed:", error);
    return "down" as const;
  }
}

/**
 * Which service is down, for error messages that say so ("de database is
 * even niet bereikbaar", "inloggen lukt even niet"). Only asked after
 * something failed; never cached.
 */
export async function GET() {
  const [database, login] = await Promise.all([
    check(() => db.execute(sql`select 1`)),
    check(async () => (await clerkClient()).users.getCount()),
  ]);
  return Response.json({ database, login } satisfies ServiceStatus, {
    headers: { "Cache-Control": "no-store" },
  });
}
