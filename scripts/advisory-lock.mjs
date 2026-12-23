/**
 * Waits for a Postgres advisory lock by trying again every second, so no
 * single statement waits long: the database user has a 15s
 * statement_timeout (migration 0030), and a blocking pg_advisory_lock
 * behind another build's 25s seed would be cancelled by it.
 *
 * @param {import("postgres").Sql} sql
 * @param {number} id
 * @param {{ timeoutMs?: number, label?: string }} [options]
 */
export async function acquireLock(
  sql,
  id,
  { timeoutMs = 10 * 60_000, label = "lock" } = {},
) {
  const deadline = Date.now() + timeoutMs;
  let waited = false;
  for (;;) {
    const [row] = await sql`select pg_try_advisory_lock(${id}) as ok`;
    if (row?.ok) return;
    if (Date.now() > deadline) {
      throw new Error(
        `Gave up waiting for the ${label} after ${timeoutMs / 1000}s.`,
      );
    }
    if (!waited) {
      console.log(`[${label}] Another build holds it; waiting ...`);
      waited = true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}
