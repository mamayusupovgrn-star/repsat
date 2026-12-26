import { parseGoal } from "../progress/goal";
import {
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  LEARNED_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  TOPIC_ANSWERS_STORAGE_KEY,
  TOPIC_MARKS_STORAGE_KEY,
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
  PRACTICE_TESTS_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  GOAL_STORAGE_KEY,
] as const;

export type SyncKey = (typeof SYNC_KEYS)[number];

/** Each key's value as the app stores it */
export type Bundle = Partial<Record<SyncKey, string>>;

export const MAX_SYNCED_TESTS = 20;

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
  if (key === TEST_DATE_STORAGE_KEY) return /^\d{4}-\d{2}-\d{2}$/.test(value);
  // An empty goal is a removed one
  if (key === GOAL_STORAGE_KEY) return value === "{}" || parseGoal(value) !== null;
  const parsed = parse(value);
  if (key === RUN_HISTORY_STORAGE_KEY) return Array.isArray(parsed) && parsed.every(isValidCompletedRunRecord);
  if (key === PRACTICE_TESTS_STORAGE_KEY) return Array.isArray(parsed);
  return isRecord(parsed);
}

const isFinished = (test: unknown) => isRecord(test) && typeof test.completedAtEpochMs === "number";

/** The value to compare and upload; null when there is nothing valid to sync */
export function toSynced(key: SyncKey, stored: string | null): string | null {
  if (stored === null || !isValidValue(key, stored)) return null;
  if (key !== PRACTICE_TESTS_STORAGE_KEY) return stored;
  // An unfinished practice test stays on its device: its paused module finds its questions through it
  const finished = (parse(stored) as unknown[]).filter(isFinished);
  return finished.length > 0 ? JSON.stringify(finished) : null;
}

/** What to write back to the browser for a synced value */
export function toStored(key: SyncKey, synced: string | null, currentStored: string | null): string | null {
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
