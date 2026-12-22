import { ACTIVE_RUN_STORAGE_KEY } from "../storage/storage-schema";
import { SYNC_KEYS, type SyncKey, toSynced } from "./keys";
import { fingerprint } from "./merge";

/** Not one of the app's "_STORAGE_KEY"s: this is bookkeeping about the account, not progress to back up */
export const SYNC_STATE_KEY = "repsat:v1:sync";

export interface SyncState {
  /** The account this browser's progress belongs to; null while it belongs to nobody */
  userId: string | null;
  /** Whether to load the sign-in code at all when the app opens */
  signedIn: boolean;
  /** Fingerprint of each key's value at the last sync */
  base: Partial<Record<SyncKey, string>>;
  version: number | null;
  /** Keys the student deliberately replaced; the next sync sends them as they are */
  forced: SyncKey[];
  lastSyncedAt: number | null;
}

const blank = (): SyncState => ({ userId: null, signedIn: false, base: {}, version: null, forced: [], lastSyncedAt: null });

export function loadSyncState(): SyncState {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SYNC_STATE_KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return blank();
    const { userId, signedIn, base, version, forced, lastSyncedAt } = raw as Record<string, unknown>;
    const keys = SYNC_KEYS as readonly string[];
    return {
      userId: typeof userId === "string" ? userId : null,
      signedIn: signedIn === true,
      base:
        typeof base === "object" && base !== null
          ? Object.fromEntries(Object.entries(base).filter(([key, value]) => keys.includes(key) && typeof value === "string"))
          : {},
      version: typeof version === "number" ? version : null,
      forced: Array.isArray(forced) ? (forced.filter((key) => keys.includes(key)) as SyncKey[]) : [],
      lastSyncedAt: typeof lastSyncedAt === "number" ? lastSyncedAt : null,
    };
  } catch {
    return blank();
  }
}

export function saveSyncState(state: SyncState): void {
  try {
    localStorage.setItem(SYNC_STATE_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: the next sync starts from the older record, which only costs a re-merge
  }
}

export function clearSyncState(): void {
  try {
    localStorage.removeItem(SYNC_STATE_KEY);
  } catch {
    // nothing to clear
  }
}

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** True when this browser holds progress the account hasn't seen */
export function hasLocalChanges(state: SyncState): boolean {
  return state.forced.length > 0 || SYNC_KEYS.some((key) => fingerprint(toSynced(key, stored(key))) !== (state.base[key] ?? ""));
}

/** Removes this browser's progress, including the half-finished set and the unfinished practice test */
export function clearLocalProgress(): void {
  for (const key of [...SYNC_KEYS, ACTIVE_RUN_STORAGE_KEY]) {
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked: there was nothing to read either
    }
  }
}
