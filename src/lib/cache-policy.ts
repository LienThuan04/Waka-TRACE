import { after } from "next/server";

/**
 * Complete snapshots. Cached at the edge for 5 minutes and served stale for up to 1 hour while
 * refreshing in the background so GitHub Camo (~4s timeout) never waits on upstream latency.
 */
export const SNAPSHOT_CACHE = "public, max-age=0, s-maxage=300, stale-while-revalidate=3600";

/**
 * Degraded/empty/compiling/error snapshots. Short 30s edge TTL without stale-while-revalidate so
 * transient states recover rapidly.
 */
export const PARTIAL_CACHE = "public, max-age=0, s-maxage=30";

/**
 * Keeps the serverless worker alive until background persistence/revalidation finishes.
 * Outside a Next.js request context (tests/scripts), silently no-ops.
 */
export function finishAfterResponse(work: Promise<unknown>): void {
  const settled = work.then(
    () => undefined,
    () => undefined,
  );
  try {
    after(() => settled);
  } catch {
    // Outside request scope.
  }
}
