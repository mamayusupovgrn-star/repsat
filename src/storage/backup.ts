import { toIsoDay } from "../progress/dates";
import { isValidValue, SYNC_KEYS, type SyncKey } from "../sync/keys";
import {
  ACTIVE_RUN_STORAGE_KEY,
  ACTIVITY_STORAGE_KEY,
  DAILY_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  LEARNED_STORAGE_KEY,
  MISTAKES_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  TOPIC_ANSWERS_STORAGE_KEY,
  TOPIC_MARKS_STORAGE_KEY,
  WORDS_STORAGE_KEY,
} from "./storage-schema";

/** Everything Repset keeps in this browser. A new storage key must be added here to be backed up. The switch of the answer count stays out: a backup without it would turn it on again. */
const BACKUP_KEYS = [
  RUN_HISTORY_STORAGE_KEY,
  ACTIVE_RUN_STORAGE_KEY,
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
  THEME_STORAGE_KEY,
] as const;

const MAX_BACKUP_CHARS = 4_000_000;

export interface Backup {
  app: "repset";
  version: 1;
  exportedAt: string;
  data: Partial<Record<(typeof BACKUP_KEYS)[number], string>>;
}

export function createBackup(now = new Date()): string {
  const data: Backup["data"] = {};
  for (const key of BACKUP_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  const backup: Backup = { app: "repset", version: 1, exportedAt: now.toISOString(), data };
  return JSON.stringify(backup, null, 2);
}

/** Checks a file someone picked before anything is written, so a bad file never touches their progress. */
export function readBackup(text: string): { ok: true; backup: Backup } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  if (text.length > MAX_BACKUP_CHARS) return fail("This file is too large to be a Repset backup.");
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail("This file isn't a Repset backup.");
  }
  if (typeof raw !== "object" || raw === null) return fail("This file isn't a Repset backup.");
  const { app, version, exportedAt, data } = raw as Record<string, unknown>;
  if (app !== "repset") return fail("This file isn't a Repset backup.");
  if (version !== 1) return fail("This backup was made by a newer version of Repset.");
  if (typeof exportedAt !== "string" || typeof data !== "object" || data === null) return fail("This backup is damaged.");

  for (const [key, value] of Object.entries(data)) {
    if (!(BACKUP_KEYS as readonly string[]).includes(key) || typeof value !== "string") return fail("This backup is damaged.");
    if (key === THEME_STORAGE_KEY) {
      if (value !== "light" && value !== "dark") return fail("This backup is damaged.");
      continue;
    }
    // Progress must be in the shape the app reads: anything else would be wiped on load, here and on the account
    if ((SYNC_KEYS as readonly string[]).includes(key)) {
      if (!isValidValue(key as SyncKey, value)) return fail("This backup is damaged.");
      continue;
    }
    try {
      JSON.parse(value);
    } catch {
      return fail("This backup is damaged.");
    }
  }
  return { ok: true, backup: { app, version, exportedAt, data: data as Backup["data"] } };
}

/** Replaces this browser's progress with the backup's. */
export function restoreBackup(backup: Backup): void {
  for (const key of BACKUP_KEYS) {
    const value = backup.data[key];
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  }
}

/** Saves a backup file to the student's downloads */
export function downloadBackup(): void {
  const url = URL.createObjectURL(new Blob([createBackup()], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `repset-backup-${toIsoDay(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
