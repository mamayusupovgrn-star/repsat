import { useSyncExternalStore } from "react";
import { getSnapshot, subscribe, type SyncSnapshot } from "./runtime";

/** Only the number that says progress changed: the whole app hangs on it, and must not redraw at every step of a sync */
export function useProgressVersion(): number {
  const version = () => getSnapshot().progressVersion;
  return useSyncExternalStore(subscribe, version, version);
}

/** The account and sync status, kept up to date */
export function useSync(): SyncSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
