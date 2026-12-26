import type { ActiveRunState } from "../storage/storage-schema";

export const RW_DURATION_SECONDS = 1920; // 32:00
export const MATH_DURATION_SECONDS = 2100; // 35:00
export const FIVE_MINUTE_WARNING_SECONDS = 300; // 05:00

/**
 * Compute the absolute UTC epoch deadline (in ms) from a start timestamp and duration.
 */
export function createDeadlineEpochMs(
  startedAtEpochMs: number,
  durationSeconds: number,
): number {
  const safeDuration = Number.isFinite(durationSeconds)
    ? Math.max(0, durationSeconds)
    : 0;
  return startedAtEpochMs + safeDuration * 1000;
}

/**
 * Derive whole seconds remaining from an absolute deadline and current time.
 * Always clamps at 0; never relies on decrementing a mutable counter.
 */
export function computeRemainingSeconds(
  deadlineEpochMs: number,
  nowEpochMs: number,
): number {
  if (!Number.isFinite(deadlineEpochMs) || !Number.isFinite(nowEpochMs)) {
    return 0;
  }
  return Math.max(0, Math.ceil((deadlineEpochMs - nowEpochMs) / 1000));
}

/**
 * Format a non-negative integer duration as zero-padded MM:SS.
 * Negative or non-finite inputs clamp to "00:00".
 */
export function formatSecondsMMSS(totalSeconds: number): string {
  const clamped = Number.isFinite(totalSeconds)
    ? Math.max(0, Math.floor(totalSeconds))
    : 0;
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** A length of time as a clock shows it: "3:40" */
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * Return true strictly during the final 5 minutes (0 < remaining <= 300).
 */
export function isInFinalFiveMinutes(remainingSeconds: number): boolean {
  return (
    Number.isFinite(remainingSeconds) &&
    remainingSeconds > 0 &&
    remainingSeconds <= FIVE_MINUTE_WARNING_SECONDS
  );
}

/**
 * Return true when the deadline has been reached or passed.
 */
export function isTimerExpired(
  deadlineEpochMs: number,
  nowEpochMs: number,
): boolean {
  return computeRemainingSeconds(deadlineEpochMs, nowEpochMs) === 0;
}

/** This long before the end, a student who left may still have been working up to it */
const AWAY_MS = 2 * 60_000;

/** Whether nobody was at a timed test when its clock ran out */
export function wasAwayAtTheEnd(deadlineEpochMs: number, lastSeenEpochMs: number): boolean {
  return deadlineEpochMs - lastSeenEpochMs > AWAY_MS;
}

/**
 * Whether a test whose student left has too much blank to count. A full test's module is handed in with half
 * of it answered, as it would otherwise start again and lose those answers. Any other test keeps them, without a score.
 */
export function leftUnfinished(answered: number, totalQuestions: number, inFullTest: boolean): boolean {
  return inFullTest ? answered * 2 < totalQuestions : answered < totalQuestions;
}

/** Whether a saved test's clock ran out while the student was away with too much blank: it gets no score */
export function isLost(run: ActiveRunState, totalQuestions: number, nowEpochMs: number): boolean {
  return (
    run.deadlineEpochMs !== null &&
    isTimerExpired(run.deadlineEpochMs, nowEpochMs) &&
    wasAwayAtTheEnd(run.deadlineEpochMs, run.lastSavedAtEpochMs) &&
    leftUnfinished(answeredSoFar(run), totalQuestions, run.build?.startsWith("pt-") ?? false)
  );
}

export const answeredSoFar = (run: ActiveRunState): number =>
  Object.values(run.attempts).filter(({ answer }) => answer?.trim()).length;

/**
 * Timer may only be hidden when strictly more than 5 minutes (300s) remain.
 */
export function canHideTimer(remainingSeconds: number): boolean {
  return (
    Number.isFinite(remainingSeconds) &&
    remainingSeconds > FIVE_MINUTE_WARNING_SECONDS
  );
}
