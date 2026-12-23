import type { Location } from "react-router";
import { ACTIVE_RUN_STORAGE_KEY } from "./storage/storage-schema";

/**
 * The saved run that this test page goes on with, by the same rules as the page (computeBootSnapshot).
 * Only reads: a damaged save is the page's to reset and report.
 */
function runGoingOn({ pathname, search }: Location): string | null {
  try {
    const run = JSON.parse(localStorage.getItem(ACTIVE_RUN_STORAGE_KEY) ?? "null");
    const asked = new URLSearchParams(search);
    const sameTest =
      pathname === `/run/${run.runType}` &&
      (asked.get("module") ?? "1") === String(run.moduleNumber ?? 1) &&
      (asked.get("build") ?? undefined) === run.build;
    const timeIsUp = run.deadlineEpochMs !== null && run.deadlineEpochMs <= Date.now();
    return sameTest && !timeIsUp ? run.runId : null;
  } catch {
    return null; // nothing saved, or nothing readable
  }
}

/**
 * What the router saves a page's scroll position under. A test's address outlives the test: after the
 * results it starts a new run, and once the time is up it shows the results. So a place on a test page
 * belongs to the run it was left in, and with no run going it gets a key that is never asked for again.
 */
export function scrollKey(location: Location): string {
  // Every page opened by its address has the key "default", so the path tells them apart
  if (!location.pathname.startsWith("/run/")) return `${location.pathname}:${location.key}`;
  return `${location.key}:${runGoingOn(location) ?? `none-${Date.now()}`}`;
}
