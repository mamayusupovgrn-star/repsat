import type { HighlightRecord } from "../engine/highlight-engine";
import {
  ACTIVE_RUN_STORAGE_KEY,
  isFinished,
  MAX_SAVED_RUNS,
  RUN_HISTORY_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  type ActiveRunState,
  type CompletedRunRecord,
  type QuestionAttemptState,
  type ToolUsageStats,
} from "./storage-schema";

const VALID_CHOICE_IDS = new Set(["A", "B", "C", "D"]);
const VALID_HIGHLIGHT_COLORS = new Set(["yellow", "blue", "pink", "underline"]);

function getLocalStorageSafely(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidToolUsage(raw: unknown): raw is ToolUsageStats {
  if (!isPlainObject(raw)) return false;
  return (
    typeof raw.usedNavigation === "boolean" &&
    typeof raw.highlightsCreated === "number" &&
    Number.isFinite(raw.highlightsCreated) &&
    raw.highlightsCreated >= 0 &&
    typeof raw.crossOutsUsed === "number" &&
    Number.isFinite(raw.crossOutsUsed) &&
    raw.crossOutsUsed >= 0 &&
    typeof raw.questionsFlagged === "number" &&
    Number.isFinite(raw.questionsFlagged) &&
    raw.questionsFlagged >= 0 &&
    typeof raw.calculatorOpened === "boolean" &&
    typeof raw.referenceSheetOpened === "boolean" &&
    typeof raw.gridInEntered === "boolean"
  );
}

function isQuestionSeconds(raw: unknown): raw is Record<string, number> | undefined {
  return (
    raw === undefined ||
    (isPlainObject(raw) &&
      Object.values(raw).every((s) => typeof s === "number" && Number.isFinite(s) && s >= 0))
  );
}

function isChoiceArray(raw: unknown): raw is Array<"A" | "B" | "C" | "D"> {
  return (
    Array.isArray(raw) &&
    raw.every((item) => typeof item === "string" && VALID_CHOICE_IDS.has(item))
  );
}

function isValidAttemptState(raw: unknown): raw is QuestionAttemptState {
  if (!isPlainObject(raw)) return false;
  if (raw.answer !== null && typeof raw.answer !== "string") return false;
  if (raw.answeredOn !== undefined && typeof raw.answeredOn !== "string") return false;
  if (typeof raw.flagged !== "boolean") return false;
  if (!isChoiceArray(raw.crossedOutChoices)) return false;
  if (
    !Array.isArray(raw.crossOutUndoStack) ||
    !raw.crossOutUndoStack.every(isChoiceArray)
  ) {
    return false;
  }
  return true;
}

export function isValidHighlightRecord(raw: unknown): raw is HighlightRecord {
  if (!isPlainObject(raw)) return false;
  return (
    typeof raw.id === "string" &&
    typeof raw.questionId === "string" &&
    typeof raw.startOffset === "number" &&
    Number.isFinite(raw.startOffset) &&
    raw.startOffset >= 0 &&
    typeof raw.endOffset === "number" &&
    Number.isFinite(raw.endOffset) &&
    raw.endOffset > raw.startOffset &&
    typeof raw.color === "string" &&
    VALID_HIGHLIGHT_COLORS.has(raw.color) &&
    typeof raw.note === "string"
  );
}

function isValidActiveRun(raw: unknown): raw is ActiveRunState {
  if (!isPlainObject(raw)) return false;
  if (raw.schemaVersion !== 1) return false;
  if (typeof raw.runId !== "string" || raw.runId.length === 0) return false;
  if (raw.runType !== "intro" && raw.runType !== "rw" && raw.runType !== "math") {
    return false;
  }
  if (
    raw.moduleNumber !== undefined &&
    raw.moduleNumber !== 1 &&
    raw.moduleNumber !== 2 &&
    raw.moduleNumber !== 3
  ) {
    return false;
  }
  if (raw.build !== undefined && typeof raw.build !== "string") return false;
  if (raw.timingMode !== "timed" && raw.timingMode !== "untimed") return false;
  if (
    typeof raw.startedAtEpochMs !== "number" ||
    !Number.isFinite(raw.startedAtEpochMs)
  ) {
    return false;
  }
  if (
    raw.deadlineEpochMs !== null &&
    (typeof raw.deadlineEpochMs !== "number" ||
      !Number.isFinite(raw.deadlineEpochMs))
  ) {
    return false;
  }
  if (typeof raw.timerHidden !== "boolean") return false;
  if (typeof raw.fiveMinAlertShown !== "boolean") return false;
  if (
    typeof raw.currentIndex !== "number" ||
    !Number.isInteger(raw.currentIndex) ||
    raw.currentIndex < 0
  ) {
    return false;
  }
  if (raw.view !== "question" && raw.view !== "check-your-work") return false;

  if (!isPlainObject(raw.attempts)) return false;
  for (const val of Object.values(raw.attempts)) {
    if (!isValidAttemptState(val)) return false;
  }

  if (!isPlainObject(raw.highlights)) return false;
  for (const val of Object.values(raw.highlights)) {
    if (!Array.isArray(val) || !val.every(isValidHighlightRecord)) {
      return false;
    }
  }

  if (
    !Array.isArray(raw.dismissedHints) ||
    !raw.dismissedHints.every((h) => typeof h === "string")
  ) {
    return false;
  }
  if (typeof raw.tipsSkipped !== "boolean") return false;
  if (!isValidToolUsage(raw.toolUsage)) return false;
  if (!isQuestionSeconds(raw.questionSeconds)) return false;
  if (
    typeof raw.lastSavedAtEpochMs !== "number" ||
    !Number.isFinite(raw.lastSavedAtEpochMs)
  ) {
    return false;
  }

  return true;
}

export function isValidCompletedRunRecord(raw: unknown): raw is CompletedRunRecord {
  if (!isPlainObject(raw)) return false;
  if (raw.schemaVersion !== 1) return false;
  if (typeof raw.runId !== "string" || raw.runId.length === 0) return false;
  if (raw.runType !== "rw" && raw.runType !== "math") return false;
  if (
    raw.moduleNumber !== undefined &&
    raw.moduleNumber !== 1 &&
    raw.moduleNumber !== 2 &&
    raw.moduleNumber !== 3
  ) {
    return false;
  }
  if (raw.build !== undefined && typeof raw.build !== "string") return false;
  if (typeof raw.moduleTitle !== "string" || raw.moduleTitle.length === 0) {
    return false;
  }
  if (raw.timingMode !== "timed" && raw.timingMode !== "untimed") return false;
  if (
    typeof raw.completedAtEpochMs !== "number" ||
    !Number.isFinite(raw.completedAtEpochMs)
  ) {
    return false;
  }
  if (
    typeof raw.elapsedSeconds !== "number" ||
    !Number.isFinite(raw.elapsedSeconds) ||
    raw.elapsedSeconds < 0
  ) {
    return false;
  }
  if (typeof raw.expiredByTimer !== "boolean") return false;
  if (
    typeof raw.totalQuestions !== "number" ||
    !Number.isInteger(raw.totalQuestions) ||
    raw.totalQuestions <= 0
  ) {
    return false;
  }
  if (
    raw.correctCount !== null &&
    (typeof raw.correctCount !== "number" ||
      !Number.isFinite(raw.correctCount) ||
      raw.correctCount < 0)
  ) {
    return false;
  }
  if (
    raw.accuracyPercent !== null &&
    (typeof raw.accuracyPercent !== "number" ||
      !Number.isFinite(raw.accuracyPercent) ||
      raw.accuracyPercent < 0)
  ) {
    return false;
  }
  if (!isValidToolUsage(raw.toolUsage)) return false;
  if (!isQuestionSeconds(raw.questionSeconds)) return false;
  if (!isPlainObject(raw.submittedAnswers)) return false;
  for (const val of Object.values(raw.submittedAnswers)) {
    if (val !== null && typeof val !== "string") return false;
  }
  if (
    raw.flaggedQuestionIds !== undefined &&
    (!Array.isArray(raw.flaggedQuestionIds) ||
      !raw.flaggedQuestionIds.every((id) => typeof id === "string"))
  ) {
    return false;
  }
  return true;
}

/** The saved run's text as this tab last read or wrote it, to notice another tab's save */
let knownActiveRun: string | null = null;

/**
 * What another tab did with the saved run since this one last read or wrote it: saved it, or removed it (null).
 * Undefined when it did nothing, or left something unreadable.
 */
export function activeRunFromAnotherTab(): ActiveRunState | null | undefined {
  try {
    const rawText = getLocalStorageSafely()?.getItem(ACTIVE_RUN_STORAGE_KEY);
    if (rawText === undefined || rawText === knownActiveRun) return undefined;
    if (rawText === null) {
      knownActiveRun = null;
      return null;
    }
    const parsed: unknown = JSON.parse(rawText);
    if (!isValidActiveRun(parsed)) return undefined;
    knownActiveRun = rawText;
    return parsed;
  } catch {
    return undefined;
  }
}

/**
 * Loads the active in-progress run from localStorage, discarding and flagging
 * any corrupted JSON or mismatched schema versions without throwing.
 */
export function loadActiveRun(): {
  run: ActiveRunState | null;
  corrupted: boolean;
} {
  const storage = getLocalStorageSafely();
  if (!storage) {
    return { run: null, corrupted: false };
  }

  let rawText: string | null = null;
  try {
    rawText = storage.getItem(ACTIVE_RUN_STORAGE_KEY);
  } catch {
    return { run: null, corrupted: false };
  }
  knownActiveRun = rawText;

  if (rawText === null) {
    return { run: null, corrupted: false };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (isValidActiveRun(parsed)) {
      return { run: parsed, corrupted: false };
    }
  } catch {
    // Fall through to safe cleanup
  }

  try {
    storage.removeItem(ACTIVE_RUN_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  return { run: null, corrupted: true };
}

/**
 * Persists an ActiveRunState snapshot safely, returning false if storage throws.
 */
export function saveActiveRun(state: ActiveRunState): boolean {
  const storage = getLocalStorageSafely();
  if (!storage) {
    return false;
  }
  try {
    const rawText = JSON.stringify(state);
    storage.setItem(ACTIVE_RUN_STORAGE_KEY, rawText);
    knownActiveRun = rawText;
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes any active unfinished run from browser localStorage.
 */
export function clearActiveRun(): void {
  const storage = getLocalStorageSafely();
  if (!storage) return;
  try {
    storage.removeItem(ACTIVE_RUN_STORAGE_KEY);
    knownActiveRun = null;
  } catch {
    // Ignore storage removal errors
  }
}

/**
 * Loads up to MAX_SAVED_RUNS completed scored runs from localStorage, clearing
 * and signaling corruption safely on broken JSON or invalid entry schemas.
 */
export function loadRunHistory(): {
  runs: CompletedRunRecord[];
  corrupted: boolean;
} {
  const storage = getLocalStorageSafely();
  if (!storage) {
    return { runs: [], corrupted: false };
  }

  let rawText: string | null = null;
  try {
    rawText = storage.getItem(RUN_HISTORY_STORAGE_KEY);
  } catch {
    return { runs: [], corrupted: false };
  }

  if (rawText === null) {
    return { runs: [], corrupted: false };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (
      Array.isArray(parsed) &&
      parsed.every((item) => isValidCompletedRunRecord(item))
    ) {
      return { runs: parsed.slice(0, MAX_SAVED_RUNS), corrupted: false };
    }
  } catch {
    // Fall through to safe cleanup
  }

  try {
    storage.removeItem(RUN_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  historyResetPending = true;
  return { runs: [], corrupted: true };
}

// The first read (App's backfill) wipes a corrupted history; this keeps the notice for the page that shows it
let historyResetPending = false;

/** True after a corrupted history was wiped this session, until the notice is dismissed */
export function historyWasReset(): boolean {
  return historyResetPending;
}

export function acknowledgeHistoryReset(): void {
  historyResetPending = false;
}

/**
 * Prepends a completed scored run (ignoring unscored intro runs), caps history
 * to MAX_SAVED_RUNS entries, persists safely, and returns the updated history list.
 */
export function saveCompletedRun(
  record: CompletedRunRecord,
): CompletedRunRecord[] {
  const existing = loadRunHistory().runs;
  if (record.runType === "intro") {
    return existing;
  }

  const nextRuns = [
    record,
    ...existing.filter((item) => item.runId !== record.runId),
  ].slice(0, MAX_SAVED_RUNS);

  const storage = getLocalStorageSafely();
  if (storage) {
    try {
      storage.setItem(RUN_HISTORY_STORAGE_KEY, JSON.stringify(nextRuns));
    } catch {
      // Fail safely without throwing on QuotaExceededError
    }
  }

  return nextRuns;
}

/**
 * Finds a saved completed run by runId, returning null if missing or corrupted.
 */
export function getCompletedRunById(runId: string): CompletedRunRecord | null {
  if (!runId) return null;
  const { runs } = loadRunHistory();
  return runs.find((run) => run.runId === runId) ?? null;
}

/**
 * Clears all saved completed runs from browser localStorage.
 */
export function clearRunHistory(): void {
  const storage = getLocalStorageSafely();
  if (!storage) return;
  try {
    storage.removeItem(RUN_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

/**
 * Earlier finished runs of the same kind, newest first, from history ordered newest first: sets with sets, easy
 * short tests with easy short tests. A full test's modules have none, because their mix depends on the student.
 */
export function findEarlierRuns(
  runs: CompletedRunRecord[],
  runId: string,
): CompletedRunRecord[] {
  const kind = (run: CompletedRunRecord) => `${run.runType} ${(run.build ?? "set").replace(/-\d+$/, "")}`;
  const index = runs.findIndex((run) => run.runId === runId);
  if (index === -1 || runs[index].build?.startsWith("pt-")) return [];
  return runs.slice(index + 1).filter((run) => kind(run) === kind(runs[index]) && isFinished(run));
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The student's SAT date as YYYY-MM-DD, or null if unset or malformed. */
export function loadTestDate(): string | null {
  const storage = getLocalStorageSafely();
  if (!storage) return null;
  try {
    const value = storage.getItem(TEST_DATE_STORAGE_KEY);
    return value && ISO_DATE_PATTERN.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveTestDate(isoDate: string): void {
  if (!ISO_DATE_PATTERN.test(isoDate)) return;
  const storage = getLocalStorageSafely();
  if (!storage) return;
  try {
    storage.setItem(TEST_DATE_STORAGE_KEY, isoDate);
  } catch {
    // Fail safely on QuotaExceededError
  }
}

/** Whole calendar days from `now` (local time) to a YYYY-MM-DD date; negative once it has passed. */
export function daysUntilTestDate(isoDate: string, now: Date): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // round, not floor: a DST shift makes some days 23 or 25 hours long
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}
