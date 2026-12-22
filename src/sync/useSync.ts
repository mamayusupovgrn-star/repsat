import { useSyncExternalStore } from "react";
import { getSnapshot, subscribe, type SyncSnapshot } from "./runtime";

/** The account and sync status, kept up to date */
export function useSync(): SyncSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
