import { COUNT_STORAGE_KEY, THEME_STORAGE_KEY } from "../storage/storage-schema";
import { type Bundle, isValidValue, SYNC_KEYS, type SyncKey, toSynced } from "./keys";
import { fingerprint, SHADOWED } from "./merge";

/** Not one of the app's "_STORAGE_KEY"s: this is bookkeeping about the account, not progress to back up */
export const SYNC_STATE_KEY = "repsat:v1:sync";

/** When a student's progress was last removed from this browser: a tab that opened before then still shows it */
export const CLEARED_KEY = "repsat:v1:cleared";

/** The signed-in student's name as Google sent it, so the greeting has it before the sign-in code loads. Gone at sign-out. */
const ACCOUNT_NAME_KEY = "repsat:v1:account-name";

export function loadAccountName(): string | null {
  try {
    return localStorage.getItem(ACCOUNT_NAME_KEY);
  } catch {
    return null;
  }
}

export function saveAccountName(name: string | null): void {
  try {
    if (name) localStorage.setItem(ACCOUNT_NAME_KEY, name);
    else localStorage.removeItem(ACCOUNT_NAME_KEY);
  } catch {
    // storage blocked: the greeting gets the name a moment later
  }
}

/**
 * How the student said they heard about the site, until it has been added to the total. It never goes into the
 * account's progress: the total is kept without names.
 */
export const HEARD_FROM_KEY = "repsat:v1:heard-from";

export function loadHeardFrom(): string | null {
  try {
    return localStorage.getItem(HEARD_FROM_KEY);
  } catch {
    return null;
  }
}

export function saveHeardFrom(answer: string | null): void {
  try {
    if (answer) localStorage.setItem(HEARD_FROM_KEY, answer);
    else localStorage.removeItem(HEARD_FROM_KEY);
  } catch {
    // storage blocked: the answer isn't counted
  }
}

/** What this browser held when a value went up: the point from which later changes are counted */
export interface SyncPoint {
  /** Fingerprint of each key's value */
  base: Partial<Record<SyncKey, string>>;
  /** The value itself, for the SHADOWED keys */
  shadow: Bundle;
}

export interface SyncState extends SyncPoint {
  /** The account this browser's progress belongs to; null while it belongs to nobody */
  userId: string | null;
  /** Fingerprint of that account's email: a student who deletes the account and signs up again gets a new userId */
  email: string | null;
  /** Whether to load the sign-in code at all when the app opens */
  signedIn: boolean;
  /** Saves whose answer hasn't arrived. The account lists the ones that reached it, so none is counted twice. */
  pending: Array<SyncPoint & { id: string }>;
  /** The account's version this browser holds */
  version: number | null;
  /** Keys the student deliberately replaced; the next sync sends them as they are */
  forced: SyncKey[];
  lastSyncedAt: number | null;
  /** The progress here is from an account that was deleted: ask before it joins another */
  leftover?: true;
}

const blank = (): SyncState => ({
  userId: null,
  email: null,
  signedIn: false,
  base: {},
  shadow: {},
  pending: [],
  version: null,
  forced: [],
  lastSyncedAt: null,
});

const entriesOf = (value: unknown) => (typeof value === "object" && value !== null ? Object.entries(value) : []);

function readPoint(raw: { base?: unknown; shadow?: unknown }): SyncPoint {
  const keys = SYNC_KEYS as readonly string[];
  return {
    base: Object.fromEntries(entriesOf(raw.base).filter(([key, value]) => keys.includes(key) && typeof value === "string")),
    shadow: Object.fromEntries(
      entriesOf(raw.shadow).filter(([key, value]) => SHADOWED.includes(key as SyncKey) && typeof value === "string" && isValidValue(key as SyncKey, value)),
    ),
  };
}

export function loadSyncState(): SyncState {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SYNC_STATE_KEY) ?? "null");
    if (typeof raw !== "object" || raw === null) return blank();
    const { userId, email, signedIn, pending, version, forced, lastSyncedAt, leftover } = raw as Record<string, unknown>;
    const keys = SYNC_KEYS as readonly string[];
    return {
      ...readPoint(raw),
      userId: typeof userId === "string" ? userId : null,
      email: typeof email === "string" ? email : null,
      signedIn: signedIn === true,
      pending: Array.isArray(pending)
        ? pending.flatMap((save) => (typeof save?.id === "string" ? [{ id: save.id as string, ...readPoint(save) }] : []))
        : [],
      version: typeof version === "number" ? version : null,
      forced: Array.isArray(forced) ? (forced.filter((key) => keys.includes(key)) as SyncKey[]) : [],
      lastSyncedAt: typeof lastSyncedAt === "number" ? lastSyncedAt : null,
      ...(leftover === true && { leftover }),
    };
  } catch {
    return blank();
  }
}

/** False when the notes didn't fit in full. Then the values are left out, and the next sync combines without them. */
export function saveSyncState(state: SyncState): boolean {
  for (const notes of [state, { ...state, shadow: {}, pending: [] }]) {
    try {
      localStorage.setItem(SYNC_STATE_KEY, JSON.stringify(notes));
      return notes === state;
    } catch {
      // storage full or blocked
    }
  }
  return false;
}

/** The account is gone, and what it left in this browser belongs to nobody the app can name */
export function markLeftover(): void {
  saveSyncState({ ...blank(), leftover: true });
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

let clearedAt = stored(CLEARED_KEY);

/** Tells the browser's other tabs that the progress they show was removed */
export function tellCleared(): void {
  try {
    localStorage.setItem(CLEARED_KEY, String(Date.now()));
  } catch {
    // storage blocked: no other tab read anything from it
  }
  clearedAt = stored(CLEARED_KEY);
}

/** True, once, after another tab removed the progress this one was opened with */
export function clearedElsewhere(): boolean {
  const before = clearedAt;
  clearedAt = stored(CLEARED_KEY);
  return clearedAt !== before;
}

/** True when this browser holds progress the account hasn't seen */
export function hasLocalChanges(state: SyncState): boolean {
  return state.forced.length > 0 || SYNC_KEYS.some((key) => fingerprint(toSynced(key, stored(key))) !== (state.base[key] ?? ""));
}

/** Removes everything a student left in this browser: progress, unfinished tests, choices and notes. The theme stays, and so does a "no" to the answer count. */
export function clearLocalProgress(): void {
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      const kept = [THEME_STORAGE_KEY, COUNT_STORAGE_KEY, SYNC_STATE_KEY, CLEARED_KEY, ACCOUNT_NAME_KEY];
      const ours = Object.keys(window[storage]).filter((key) => key.startsWith("repsat:v1:") && !kept.includes(key));
      for (const key of ours) window[storage].removeItem(key);
    } catch {
      // storage blocked: there was nothing to read either
    }
  }
}
