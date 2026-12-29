import { parseGoal } from "../progress/goal";
import { isName } from "../progress/name";
import { parseWelcome } from "../progress/welcome";
import {
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  LEARNED_STORAGE_KEY,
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
import { isValidCompletedRunRecord } from "../storage/storage-service";

/** The progress that follows a signed-in student. The half-finished set and the theme stay on the device. */
export const SYNC_KEYS = [
  RUN_HISTORY_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  LEARNED_STORAGE_KEY,
  TOPIC_ANSWERS_STORAGE_KEY,
  TOPIC_MARKS_STORAGE_KEY,
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  WORDS_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  NAME_STORAGE_KEY,
  WELCOME_STORAGE_KEY,
] as const;

export type SyncKey = (typeof SYNC_KEYS)[number];

/** Each key's value as the app stores it */
export type Bundle = Partial<Record<SyncKey, string>>;

function parse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** True only for a value its loader would keep: sync never writes anything a loader would wipe */
export function isValidValue(key: SyncKey, value: string): boolean {
  // Saved as plain text, not JSON
  // An empty date is a removed one
  if (key === TEST_DATE_STORAGE_KEY) return value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value);
  // An empty goal is a removed one
  if (key === GOAL_STORAGE_KEY) return value === "{}" || parseGoal(value) !== null;
  // Plain text too; an empty name is a removed one
  if (key === NAME_STORAGE_KEY) return isName(value);
  // Empty when deliberately cleared
  if (key === WELCOME_STORAGE_KEY) return value === "{}" || parseWelcome(value) !== null;
  const parsed = parse(value);
  if (key === RUN_HISTORY_STORAGE_KEY) return Array.isArray(parsed) && parsed.every(isValidCompletedRunRecord);
  if (key === PRACTICE_TESTS_STORAGE_KEY) return Array.isArray(parsed);
  return isRecord(parsed);
}

const isFinished = (test: unknown) => isRecord(test) && typeof test.completedAtEpochMs === "number";

/** A topic answer that wasn't checked yet. This device grades it when the student leaves; two devices would count it twice. */
const isOpen = (entry: unknown): entry is Record<string, unknown> => isRecord(entry) && typeof entry.answer === "string" && entry.checked !== true;
/** The same in a mistake review */
const hasGiven = (entry: unknown): entry is Record<string, unknown> => isRecord(entry) && entry.given !== undefined;

const at = (entry: unknown) => (isRecord(entry) && typeof entry.at === "number" ? entry.at : -1);

/** The value to compare and upload; null when there is nothing valid to sync */
export function toSynced(key: SyncKey, stored: string | null): string | null {
  if (stored === null || !isValidValue(key, stored)) return null;
  if (key === TOPIC_ANSWERS_STORAGE_KEY || key === MISTAKES_STORAGE_KEY) {
    const entries = Object.entries(parse(stored) as Record<string, unknown>);
    if (key === TOPIC_ANSWERS_STORAGE_KEY) {
      const done = entries.filter(([, entry]) => !isOpen(entry));
      return done.length === entries.length ? stored : JSON.stringify(Object.fromEntries(done));
    }
    if (!entries.some(([, entry]) => hasGiven(entry))) return stored;
    return JSON.stringify(Object.fromEntries(entries.map(([id, entry]) => [id, isRecord(entry) ? { ...entry, given: undefined } : entry])));
  }
  if (key !== PRACTICE_TESTS_STORAGE_KEY) return stored;
  // An unfinished practice test stays on its device: its paused module finds its questions through it
  const finished = (parse(stored) as unknown[]).filter(isFinished);
  return finished.length > 0 ? JSON.stringify(finished) : null;
}

/** Puts this device's unchecked answers back, unless another device has moved the question on since */
function withOpenAnswers(key: SyncKey, synced: string, currentStored: string): string {
  const out = parse(synced) as Record<string, unknown>;
  const current = isValidValue(key, currentStored) ? (parse(currentStored) as Record<string, unknown>) : {};
  for (const [id, mine] of Object.entries(current)) {
    const theirs = out[id];
    if (key === TOPIC_ANSWERS_STORAGE_KEY) {
      if (isOpen(mine) && at(mine) > at(theirs)) out[id] = mine;
    } else if (hasGiven(mine) && isRecord(theirs) && theirs.box === mine.box && theirs.dueOn === mine.dueOn) {
      out[id] = { ...theirs, given: mine.given };
    }
  }
  return JSON.stringify(out);
}

/** What to write back to the browser for a synced value */
export function toStored(key: SyncKey, synced: string | null, currentStored: string | null): string | null {
  if (synced !== null && currentStored !== null && toSynced(key, currentStored) !== currentStored) {
    if (key === TOPIC_ANSWERS_STORAGE_KEY || key === MISTAKES_STORAGE_KEY) return withOpenAnswers(key, synced, currentStored);
  }
  if (key !== PRACTICE_TESTS_STORAGE_KEY) return synced;
  const current = currentStored !== null && isValidValue(key, currentStored) ? (parse(currentStored) as unknown[]) : [];
  const unfinished = current.find((test) => !isFinished(test));
  const finished = synced === null ? [] : (parse(synced) as unknown[]);
  // No trimming here: what is written must read back as exactly what was synced, or the two never settle
  const tests = unfinished === undefined ? finished : [unfinished, ...finished];
  return tests.length > 0 ? JSON.stringify(tests) : null;
}

export function readLocalBundle(): Bundle {
  const bundle: Bundle = {};
  for (const key of SYNC_KEYS) {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(key);
    } catch {
      // storage blocked: nothing to sync
    }
    const synced = toSynced(key, stored);
    if (synced !== null) bundle[key] = synced;
  }
  return bundle;
}
