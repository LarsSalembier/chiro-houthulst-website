import type { ServiceStatus } from "~/app/api/status/route";

/**
 * Asks the server which service is down after something failed. Null when
 * even that doesn't answer (no internet, or the site itself is down).
 */
export async function checkServices(): Promise<ServiceStatus | null> {
  try {
    const response = await fetch("/api/status", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    return response.ok ? ((await response.json()) as ServiceStatus) : null;
  } catch {
    return null;
  }
}
