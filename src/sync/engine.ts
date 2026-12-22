import { type Bundle, readLocalBundle, SYNC_KEYS, toStored, toSynced } from "./keys";
import { fingerprint, reconcile } from "./merge";
import { loadSyncState, saveSyncState } from "./state";

/** The saved row's shape. A device that meets a higher number stops syncing: it never writes over a newer format. */
export const FORMAT = 1;

export interface RemoteDoc {
  format: number;
  keys: Bundle;
}

/** The account's saved copy. Both calls throw on a network or sign-in failure. */
export interface RemoteStore {
  load(): Promise<{ doc: RemoteDoc; version: number } | null>;
  /** Replaces the given version (null: creates the row). False when another device saved first. */
  save(doc: RemoteDoc, expectedVersion: number | null): Promise<boolean>;
}

export type SyncOutcome =
  | { kind: "synced"; wroteLocal: boolean }
  | { kind: "outdated" }
  /** An exam screen is open: nothing local was touched, the next sync finishes the job */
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
    for (let attempt = 0; attempt < MAX_ATTEMPTS && merged === null; attempt += 1) {
      const row = await remote.load();
      if (row && row.doc.format > FORMAT) return { kind: "outdated" };
      const theirs: Record<string, unknown> = row && typeof row.doc.keys === "object" && row.doc.keys !== null ? row.doc.keys : {};
      const candidate = reconcile({ local: localAtStart, remote: theirs as Bundle, base: started.base, forced: started.forced });

      if (SYNC_KEYS.every((key) => candidate[key] === theirs[key])) {
        merged = candidate;
        version = row?.version ?? null;
        break;
      }
      // Keys this version doesn't know ride along untouched
      const unknown = Object.fromEntries(Object.entries(theirs).filter(([key]) => !(SYNC_KEYS as readonly string[]).includes(key)));
      if (await remote.save({ format: FORMAT, keys: { ...unknown, ...candidate } }, row?.version ?? null)) {
        merged = candidate;
        version = (row?.version ?? 0) + 1;
      }
    }
    if (merged === null) return { kind: "error", error: new Error("Another device kept saving first") };

    if (!canWriteLocal()) return { kind: "busy" };

    let wroteLocal = false;
    let writeError: unknown = null;
    for (const key of SYNC_KEYS) {
      const target = merged[key];
      const before = localAtStart[key] ?? null;
      if (target === undefined || target === before) continue;
      const current = stored(key);
      // Changed while the sync was in flight: leave it, the next sync merges it
      if (toSynced(key, current) !== before) continue;
      const next = toStored(key, target, current);
      if (next === null) continue;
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
      if (target !== undefined && toSynced(key, stored(key)) === target) state.base[key] = fingerprint(target);
    }
    saveSyncState({
      ...state,
      forced: state.forced.filter((key) => !started.forced.includes(key)),
      version,
      lastSyncedAt: now(),
    });

    return writeError === null ? { kind: "synced", wroteLocal } : { kind: "error", error: writeError };
  } catch (error) {
    return { kind: "error", error };
  }
}
