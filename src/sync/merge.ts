import {
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  LEARNED_STORAGE_KEY,
  MAX_SAVED_RUNS,
  MAX_SAVED_TESTS,
  MISTAKES_STORAGE_KEY,
  NAME_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  TOPIC_ANSWERS_STORAGE_KEY,
  TOPIC_MARKS_STORAGE_KEY,
  WELCOME_STORAGE_KEY,
  WORDS_STORAGE_KEY,
} from "../storage/storage-schema";
import { type Bundle, isValidValue, SYNC_KEYS, type SyncKey } from "./keys";

/** A short stand-in for a value, to tell later whether it changed (FNV-1a; not for security) */
export function fingerprint(value: string | null): string {
  if (value === null) return "";
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${value.length}:${(hash >>> 0).toString(36)}`;
}

type Dict = Record<string, unknown>;
const isDict = (value: unknown): value is Dict => typeof value === "object" && value !== null && !Array.isArray(value);
const num = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

/** Every item from both lists once (the device's copy wins a tie), newest first */
function unionNewestFirst(local: unknown[], remote: unknown[], idField: string, limit: number): string {
  const byId = new Map<string, Dict>();
  for (const item of [...local, ...remote]) {
    if (isDict(item) && typeof item[idField] === "string" && !byId.has(item[idField])) byId.set(item[idField], item);
  }
  const items = [...byId.values()].sort((a, b) => num(b.completedAtEpochMs) - num(a.completedAtEpochMs));
  return JSON.stringify(items.slice(0, limit));
}

/** The earlier of two dates written as YYYY-MM-DD; an unreadable one loses */
const earlier = (a: string, b: string) => (a === "" ? b : b === "" ? a : a < b ? a : b);

/** Equal whatever the order of the fields */
const same = (a: unknown, b: unknown): boolean => {
  const flat = (value: unknown) => JSON.stringify(isDict(value) ? Object.entries(value).filter(([, v]) => v !== undefined).sort() : value);
  return flat(a) === flat(b);
};

/**
 * Entry by entry, whichever side changed it since `before` wins, a removal included. Only an entry both sides changed
 * goes to `both`; one that a side removed and the other changed is kept. Without a `before`, nothing is ever removed.
 */
function combineEntries(local: Dict, remote: Dict, before: Dict, both: (mine: unknown, theirs: unknown) => unknown): string {
  const out: Dict = {};
  for (const id of Object.keys({ ...remote, ...local })) {
    const [mine, theirs, was] = [local[id], remote[id], before[id]];
    const entry = same(mine, was) ? theirs : same(theirs, was) ? mine : mine === undefined ? theirs : theirs === undefined ? mine : both(mine, theirs);
    if (entry !== undefined) out[id] = entry;
  }
  return JSON.stringify(out);
}

function sooner(mine: unknown, theirs: unknown): unknown {
  // The loader drops an unreadable entry, so the readable side wins
  if (!isDict(mine) || !isDict(theirs)) return isDict(theirs) ? theirs : mine;
  // If either device saw the question missed more recently, review it sooner
  const first =
    num(theirs.box) < num(mine.box) || (num(theirs.box) === num(mine.box) && text(theirs.dueOn) < text(mine.dueOn)) ? theirs : mine;
  const reviewedOn = [text(mine.reviewedOn), text(theirs.reviewedOn)].sort()[1];
  return {
    box: first.box,
    dueOn: first.dueOn,
    addedOn: earlier(text(mine.addedOn), text(theirs.addedOn)),
    ...(reviewedOn && { reviewedOn }),
  };
}

/** The newer answer to each question or word, or its newer marks; an emptied one counts too, so starting over isn't undone */
function combineNewest(local: Dict, remote: Dict): string {
  const at = (entry: unknown) => (isDict(entry) ? num(entry.at) : -1);
  const out: Dict = { ...remote, ...local };
  for (const id of Object.keys(local)) {
    if (at(remote[id]) > at(local[id])) out[id] = remote[id];
  }
  return JSON.stringify(out);
}

/** What this device added since `before` goes on top of the account's. Without a `before` the two may be the same practice: the larger counts. */
function combineActivity(local: Dict, remote: Dict, before: Dict | null): string {
  const out: Dict = { ...remote, ...local };
  for (const day of Object.keys(local)) {
    if (!(day in remote)) continue;
    out[day] = before ? num(remote[day]) + Math.max(0, num(local[day]) - num(before[day])) : Math.max(num(local[day]), num(remote[day]));
  }
  return JSON.stringify(out);
}

/** The keys whose last synced value is kept in full, not only as a fingerprint: it tells apart what each side changed */
export const SHADOWED: readonly SyncKey[] = [ACTIVITY_STORAGE_KEY, MISTAKES_STORAGE_KEY, LEARNED_STORAGE_KEY];

/** The rule for a key that changed on both sides. Both values have passed isValidValue; `before` is the last synced one, if known. */
function combine(key: SyncKey, local: string, remote: string, before: string | undefined): string {
  const was: Dict | null = before === undefined ? null : JSON.parse(before);
  switch (key) {
    case TEST_DATE_STORAGE_KEY:
    case GOAL_STORAGE_KEY:
    case NAME_STORAGE_KEY:
    case WELCOME_STORAGE_KEY:
      return local;
    case RUN_HISTORY_STORAGE_KEY:
      return unionNewestFirst(JSON.parse(local), JSON.parse(remote), "runId", MAX_SAVED_RUNS);
    case PRACTICE_TESTS_STORAGE_KEY:
      return unionNewestFirst(JSON.parse(local), JSON.parse(remote), "id", MAX_SAVED_TESTS);
    case MISTAKES_STORAGE_KEY:
      return combineEntries(JSON.parse(local), JSON.parse(remote), was ?? {}, sooner);
    case LEARNED_STORAGE_KEY:
      // Learned on either device counts, on the later day. The queue wins over this list when it is read.
      return combineEntries(JSON.parse(local), JSON.parse(remote), was ?? {}, (mine, theirs) => (text(theirs) > text(mine) ? theirs : mine));
    case TOPIC_ANSWERS_STORAGE_KEY:
    case TOPIC_MARKS_STORAGE_KEY:
    case WORDS_STORAGE_KEY:
      return combineNewest(JSON.parse(local), JSON.parse(remote));
    case ACTIVITY_STORAGE_KEY:
      return combineActivity(JSON.parse(local), JSON.parse(remote), was);
    case DAILY_STORAGE_KEY:
      return JSON.stringify({ ...JSON.parse(local), ...JSON.parse(remote) });
  }
}

/** What a deliberately cleared key holds */
const EMPTY: Partial<Record<SyncKey, string>> = {
  [RUN_HISTORY_STORAGE_KEY]: "[]",
  [PRACTICE_TESTS_STORAGE_KEY]: "[]",
  [MISTAKES_STORAGE_KEY]: "{}",
  [LEARNED_STORAGE_KEY]: "{}",
  [TOPIC_ANSWERS_STORAGE_KEY]: "{}",
  [TOPIC_MARKS_STORAGE_KEY]: "{}",
  [ACTIVITY_STORAGE_KEY]: "{}",
  [DAILY_STORAGE_KEY]: "{}",
  [WORDS_STORAGE_KEY]: "{}",
  [GOAL_STORAGE_KEY]: "{}",
  [TEST_DATE_STORAGE_KEY]: "",
  [NAME_STORAGE_KEY]: "",
  [WELCOME_STORAGE_KEY]: "{}",
};

export interface ReconcileInput {
  local: Bundle;
  remote: Bundle;
  /** Fingerprint of each key's value at the last sync */
  base: Partial<Record<SyncKey, string>>;
  /** That value itself, for the SHADOWED keys */
  shadow?: Bundle;
  /** Keys the student deliberately replaced (Clear History, Restore): the device's value wins outright */
  forced: readonly SyncKey[];
}

/**
 * One merged bundle from this device's progress and the account's.
 * A side with nothing (or nothing readable) never removes the other side's value.
 */
export function reconcile({ local, remote, base, shadow = {}, forced }: ReconcileInput): Bundle {
  const merged: Bundle = {};
  for (const key of SYNC_KEYS) {
    const valid = (value: unknown) => (typeof value === "string" && isValidValue(key, value) ? value : undefined);
    const mine = valid(local[key]);
    const theirs = valid(remote[key]);

    let value: string | undefined;
    if (forced.includes(key)) value = mine ?? EMPTY[key];
    else if (mine === undefined) value = theirs;
    else if (theirs === undefined) value = mine;
    else if (mine === theirs || fingerprint(mine) === base[key]) value = theirs;
    else if (fingerprint(theirs) === base[key]) value = mine;
    else value = combine(key, mine, theirs, shadow[key]);

    if (value !== undefined) merged[key] = value;
  }
  return merged;
}
