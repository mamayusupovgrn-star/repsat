import type { SyncSnapshot } from "./runtime";

const ago = (count: number, unit: string) => `Synced ${count} ${unit}${count === 1 ? "" : "s"} ago`;

/** True once this browser's progress is the account's. False while a sign-in question still waits for an answer. */
export const savedToAccount = (sync: Pick<SyncSnapshot, "signedIn" | "question">): boolean => sync.signedIn && sync.question === null;

/** True for a failure to reach the server at all, in any browser's words (Safari says "Load failed") */
export const isNetworkFailure = (message: string): boolean => /fetch|network|load failed|import(ed|ing a) module/i.test(message);

/** One plain line saying where the student's progress stands */
export function syncStatusLine(sync: Pick<SyncSnapshot, "status" | "lastSyncedAt" | "question">, now = Date.now()): string {
  if (sync.question) return "Waiting for your answer on the Account page";
  if (sync.status === "syncing") return "Syncing…";
  if (sync.status === "offline") return "Offline: will sync when you're back online";
  if (sync.status === "error") return "Couldn't sync. It will try again.";
  if (sync.status === "outdated") return "Update Repset to keep syncing";
  if (sync.lastSyncedAt === null) return "Not synced yet";
  const minutes = Math.floor((now - sync.lastSyncedAt) / 60_000);
  if (minutes < 1) return "Synced just now";
  if (minutes < 60) return ago(minutes, "minute");
  if (minutes < 60 * 24) return ago(Math.floor(minutes / 60), "hour");
  return ago(Math.floor(minutes / (60 * 24)), "day");
}
