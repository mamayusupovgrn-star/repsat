import { type Bundle, isValidValue, readLocalBundle, SYNC_KEYS, toStored, toSynced } from "./keys";
import { fingerprint, reconcile } from "./merge";
import { loadSyncState, saveSyncState } from "./state";

/**
 * The saved row's shape. A device that meets a higher number stops syncing: it never writes over a newer format.
 * Raise it for any change an older version of the app would misread. (A value an older version merely can't
 * check, such as a new kind of set, is safe without that: syncOnce leaves what it can't read alone.)
 */
export const FORMAT = 1;

export interface RemoteDoc {
  format: number;
  keys: Bundle;
}

/** The saved row as this version understands it. A row it can't read keeps its format number, so a newer one still stops the sync. */
export function toRemoteDoc(raw: unknown): RemoteDoc {
  const { format, keys } = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const readable = typeof keys === "object" && keys !== null && !Array.isArray(keys);
  if (typeof format !== "number") return { format: FORMAT, keys: {} };
  return { format, keys: readable ? (keys as Bundle) : {} };
}

/** The account's saved copy. Both calls throw on a network or sign-in failure. */
export interface RemoteStore {
  load(): Promise<{ doc: RemoteDoc; version: number } | null>;
  /** Replaces the given version (null: creates the row). False when another device saved first. */
  save(doc: RemoteDoc, expectedVersion: number | null): Promise<boolean>;
}

export type SyncOutcome =
  /** unreadable: the account holds a value this version can't read (a newer app's); that key was left alone on both sides */
  | { kind: "synced"; wroteLocal: boolean; unreadable?: true }
  | { kind: "outdated" }
  /** An exam screen is open: this browser's progress was not touched, the next sync finishes the job */
  | { kind: "busy" }
  | { kind: "error"; error: unknown };

const MAX_ATTEMPTS = 3;

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function syncOnce(
  remote: RemoteStore,
  { canWriteLocal, now }: { canWriteLocal(): boolean; now(): number },
): Promise<SyncOutcome> {
  try {
    const started = loadSyncState();
    const localAtStart = readLocalBundle();

    let merged: Bundle | null = null;
    let version: number | null = null;
    let unreadable = false;
    for (let attempt = 0; attempt < MAX_ATTEMPTS && merged === null; attempt += 1) {
      const row = await remote.load();
      if (row && row.doc.format > FORMAT) return { kind: "outdated" };
      const theirs: Record<string, unknown> = row && typeof row.doc.keys === "object" && row.doc.keys !== null ? row.doc.keys : {};
      // Kept exactly as they are: keys this version doesn't know, and values it can't read. An older copy of the
      // app must never replace what a newer one saved. (A key the student deliberately replaced is the exception.)
      const kept = Object.fromEntries(
        Object.entries(theirs).filter(([key, value]) => {
          if (!(SYNC_KEYS as readonly string[]).includes(key)) return true;
          const syncKey = key as (typeof SYNC_KEYS)[number];
          return !started.forced.includes(syncKey) && !(typeof value === "string" && isValidValue(syncKey, value));
        }),
      );
      const candidate = reconcile({ local: localAtStart, remote: theirs as Bundle, base: started.base, forced: started.forced });
      for (const key of SYNC_KEYS) if (key in kept) delete candidate[key];
      unreadable = SYNC_KEYS.some((key) => key in kept);

      if (SYNC_KEYS.every((key) => key in kept || candidate[key] === theirs[key])) {
        merged = candidate;
        version = row?.version ?? null;
        break;
      }
      if (await remote.save({ format: FORMAT, keys: { ...candidate, ...kept } }, row?.version ?? null)) {
        merged = candidate;
        version = (row?.version ?? 0) + 1;
      }
    }
    if (merged === null) return { kind: "error", error: new Error("Another device kept saving first") };

    const writable = canWriteLocal();
    let wroteLocal = false;
    let writeError: unknown = null;
    for (const key of writable ? SYNC_KEYS : []) {
      const target = merged[key];
      const before = localAtStart[key] ?? null;
      if (target === undefined || target === before) continue;
      const current = stored(key);
      // Changed while the sync was in flight: leave it, the next sync merges it
      if (toSynced(key, current) !== before) continue;
      const next = toStored(key, target, current);
      if (next === null || next === current) continue;
      try {
        localStorage.setItem(key, next);
        wroteLocal = true;
      } catch (error) {
        writeError = error;
      }
    }

    // Another tab may have synced meanwhile: start from what is saved now
    const state = loadSyncState();
    for (const key of SYNC_KEYS) {
      const target = merged[key];
      if (target === undefined) continue;
      // The account now holds this value. It is the shared starting point if this browser holds it too, or held
      // it when the sync began: anything changed since then was changed on top of it, and wins the next sync.
      if (toSynced(key, stored(key)) === target || localAtStart[key] === target) state.base[key] = fingerprint(target);
    }
    saveSyncState({
      ...state,
      forced: state.forced.filter((key) => !started.forced.includes(key)),
      version,
      lastSyncedAt: writable ? now() : state.lastSyncedAt,
    });

    if (!writable) return { kind: "busy" };
    if (writeError !== null) return { kind: "error", error: writeError };
    return unreadable ? { kind: "synced", wroteLocal, unreadable } : { kind: "synced", wroteLocal };
  } catch (error) {
    return { kind: "error", error };
  }
}
