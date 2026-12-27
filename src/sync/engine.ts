import { type Bundle, isValidValue, readLocalBundle, SYNC_KEYS, toStored, toSynced } from "./keys";
import { fingerprint, reconcile, SHADOWED } from "./merge";
import { loadSyncState, saveSyncState, type SyncPoint, type SyncState } from "./state";

/**
 * The saved row's shape. A device that meets a higher number stops syncing: it never writes over a newer format.
 * Raise it for any change an older version of the app would misread. (A value an older version merely can't
 * check, such as a new kind of set, is safe without that: syncOnce leaves what it can't read alone.)
 */
export const FORMAT = 1;

export interface RemoteDoc {
  format: number;
  keys: Bundle;
  /** Names of the latest saves, so a device that never heard back can tell whether its save arrived */
  saves?: string[];
}

/** The saved row as this version understands it. A row it can't read keeps its format number, so a newer one still stops the sync. */
export function toRemoteDoc(raw: unknown): RemoteDoc {
  const { format, keys, saves } = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const readable = typeof keys === "object" && keys !== null && !Array.isArray(keys);
  if (typeof format !== "number") return { format: FORMAT, keys: {} };
  return {
    format,
    keys: readable ? (keys as Bundle) : {},
    ...(Array.isArray(saves) && { saves: saves.filter((id) => typeof id === "string") }),
  };
}

/** The account's saved copy. Every call throws on a network or sign-in failure. */
export interface RemoteStore {
  /** The number alone, to see cheaply whether another device saved something; null when there is no row */
  version(): Promise<number | null>;
  load(): Promise<{ doc: RemoteDoc; version: number } | null>;
  /** Replaces the given version (null: creates the row). False when another device saved first. */
  save(doc: RemoteDoc, expectedVersion: number | null): Promise<boolean>;
}

export type SyncOutcome =
  /** unreadable: the account holds a value this version can't read (a newer app's); that key was left alone on both sides */
  | { kind: "synced"; wroteLocal: boolean; unreadable?: true }
  | { kind: "outdated" }
  /** This browser's progress was not touched: an exam screen is open (its practice was sent), or the student signed out meanwhile */
  | { kind: "busy" }
  | { kind: "error"; error: unknown };

const MAX_ATTEMPTS = 3;
/** Enough names that a device finds its own save again after a while away */
const KEPT_SAVES = 20;

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The state to combine from. A save whose answer never came, but which the account lists, moves it forward. */
function settle(state: SyncState, saves: string[] = []): SyncState {
  const arrived = state.pending.filter((save) => saves.includes(save.id));
  return arrived.reduce(
    (now, save) => ({ ...now, base: { ...now.base, ...save.base }, shadow: { ...now.shadow, ...save.shadow } }),
    { ...state, pending: state.pending.filter((save) => !arrived.includes(save)) },
  );
}

function pointOf(bundle: Bundle, except: object): SyncPoint {
  const held = Object.entries(bundle).filter(([key]) => !(key in except)) as [keyof Bundle, string][];
  return {
    base: Object.fromEntries(held.map(([key, value]) => [key, fingerprint(value)])),
    shadow: Object.fromEntries(held.filter(([key]) => SHADOWED.includes(key))),
  };
}

export async function syncOnce(
  remote: RemoteStore,
  { canWriteLocal, now }: { canWriteLocal(): boolean; now(): number },
): Promise<SyncOutcome> {
  try {
    const start = loadSyncState();
    const signedOut = () => {
      const { userId, signedIn } = loadSyncState();
      return userId !== start.userId || signedIn !== start.signedIn;
    };

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const row = await remote.load();
      if (signedOut()) return { kind: "busy" };
      if (row && row.doc.format > FORMAT) return { kind: "outdated" };
      const theirs: Record<string, unknown> = row && typeof row.doc.keys === "object" && row.doc.keys !== null ? row.doc.keys : {};

      // Read together, and only now: another tab may have synced while this one was downloading
      const state = settle(loadSyncState(), row?.doc.saves);
      const local = readLocalBundle();
      // Kept exactly as they are: keys this version doesn't know, and values it can't read. An older copy of the
      // app must never replace what a newer one saved. (A key the student deliberately replaced is the exception.)
      const kept = Object.fromEntries(
        Object.entries(theirs).filter(([key, value]) => {
          if (!(SYNC_KEYS as readonly string[]).includes(key)) return true;
          const syncKey = key as (typeof SYNC_KEYS)[number];
          return !state.forced.includes(syncKey) && !(typeof value === "string" && isValidValue(syncKey, value));
        }),
      );
      const mergeFrom = (shadow: Bundle) => {
        const merged = reconcile({ local, remote: theirs as Bundle, base: state.base, shadow, forced: state.forced });
        for (const key of SYNC_KEYS) if (key in kept) delete merged[key];
        return merged;
      };
      const unreadable = SYNC_KEYS.some((key) => key in kept);
      const finish = (merged: Bundle, version: number | null) =>
        applyLocally({ merged, local, forced: state.forced, version, unreadable, canWriteLocal, now });

      let merged = mergeFrom(state.shadow);
      if (SYNC_KEYS.every((key) => key in kept || merged[key] === theirs[key])) {
        saveSyncState(state);
        return finish(merged, row?.version ?? null);
      }

      // Noted before it is sent: if the page closes before the answer comes, the next sync still knows what was counted
      const id = `${now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      if (!saveSyncState({ ...state, pending: [...state.pending, { id, ...pointOf(local, kept) }].slice(-MAX_ATTEMPTS) })) merged = mergeFrom({});
      const doc = { format: FORMAT, keys: { ...merged, ...kept }, saves: [...(row?.doc.saves ?? []), id].slice(-KEPT_SAVES) };
      const saved = await remote.save(doc, row?.version ?? null);
      if (signedOut()) return { kind: "busy" };
      if (saved) return finish(merged, (row?.version ?? 0) + 1);
      const latest = loadSyncState();
      saveSyncState({ ...latest, pending: latest.pending.filter((save) => save.id !== id) });
    }
    return { kind: "error", error: new Error("Another device kept saving first") };
  } catch (error) {
    return { kind: "error", error };
  }
}

/** The account holds `merged` now: writes it into this browser, unless an exam screen is open, and notes what was shared */
function applyLocally({
  merged,
  local,
  forced,
  version,
  unreadable,
  canWriteLocal,
  now,
}: {
  merged: Bundle;
  /** What this browser held when `merged` was made */
  local: Bundle;
  forced: SyncState["forced"];
  version: number | null;
  unreadable: boolean;
  canWriteLocal(): boolean;
  now(): number;
}): SyncOutcome {
  const writable = canWriteLocal();
  const shared: Bundle = {};
  let wroteLocal = false;
  let writeError: unknown = null;
  for (const key of SYNC_KEYS) {
    const target = merged[key];
    if (target === undefined) continue;
    const current = stored(key);
    let written = false;
    // Changed while the sync was in flight: leave it, the next sync merges it
    if (writable && target !== local[key] && toSynced(key, current) === (local[key] ?? null)) {
      const next = toStored(key, target, current);
      try {
        if (next !== null && next !== current) {
          localStorage.setItem(key, next);
          wroteLocal = true;
        }
        written = true;
      } catch (error) {
        writeError = error;
      }
    }
    // The starting point for the next sync: what this browser holds, if the account has all of it, or else what it
    // held when the sync began. Anything changed since then was changed on top of that.
    const held = toSynced(key, stored(key));
    const point = held !== null && (written || held === target) ? held : local[key];
    if (point !== undefined) shared[key] = point;
  }

  const { base, shadow } = pointOf(shared, {});
  const state = loadSyncState();
  saveSyncState({
    ...state,
    base: { ...state.base, ...base },
    shadow: { ...state.shadow, ...shadow },
    pending: [],
    forced: state.forced.filter((key) => !forced.includes(key)),
    // Not taken yet on an exam screen, so the older number stays: it says there is something to download
    version: writable ? version : state.version,
    lastSyncedAt: writable ? now() : state.lastSyncedAt,
  });

  if (!writable) return { kind: "busy" };
  if (writeError !== null) return { kind: "error", error: writeError };
  return unreadable ? { kind: "synced", wroteLocal, unreadable } : { kind: "synced", wroteLocal };
}
