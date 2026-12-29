import { ACTIVITY_STORAGE_KEY, answeredIn, type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { addDays, ISO_DAY, mondayOf, toIsoDay } from "./dates";

/** Questions answered per local day. A 0 is a rest day: test day without practice */
export type ActivityLog = Record<string, number>;

export function loadActivity(): ActivityLog {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(ACTIVITY_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    const log: ActivityLog = {};
    for (const [day, count] of Object.entries(raw)) {
      if (ISO_DAY.test(day) && typeof count === "number" && Number.isFinite(count) && count >= 0) log[day] = count;
    }
    return log;
  } catch {
    return {};
  }
}

function saveActivity(log: ActivityLog): void {
  try {
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(log));
  } catch {
    // storage full or blocked: activity is a nice-to-have
  }
}

export function recordActivity(day: string, count: number): void {
  const log = loadActivity();
  log[day] = (log[day] ?? 0) + count;
  saveActivity(log);
}

/** Seeds the log from saved runs the first time the app sees this browser */
export function backfillActivity(runs: CompletedRunRecord[]): void {
  try {
    if (localStorage.getItem(ACTIVITY_STORAGE_KEY) !== null) return;
  } catch {
    return;
  }
  const log: ActivityLog = {};
  for (const run of runs) {
    const day = toIsoDay(new Date(run.completedAtEpochMs));
    log[day] = (log[day] ?? 0) + (isFinished(run) ? run.totalQuestions : answeredIn(run.submittedAnswers));
  }
  saveActivity(log);
}

/** Rest on test day doesn't break the streak. Kept in the log, so it holds after a new date is set. */
export function restOnTestDay(testDate: string | null, today: string): void {
  if (testDate && testDate <= today && !(testDate in loadActivity())) recordActivity(testDate, 0);
}

/**
 * Days practiced, one after another. One day off in each Monday-to-Sunday week doesn't end the streak and doesn't count
 * in it. `dayOffLeft`: this week's hasn't been taken.
 */
export function computeStreak(log: ActivityLog, today: string): { current: number; longest: number; dayOffLeft: boolean } {
  const active = (day: string) => (log[day] ?? 0) > 0;
  /** The streak up to a day, and the weeks whose day off is inside it */
  const upTo = (last: string) => {
    const off = new Set<string>();
    let length = 0;
    let start = last;
    for (let day = last; day in log || !off.has(mondayOf(day)); day = addDays(day, -1)) {
      if (active(day)) {
        length += 1;
        start = day;
      } else if (!(day in log)) off.add(mondayOf(day));
    }
    return { length, start };
  };

  // today without practice yet does not break the streak
  const { length: current, start } = upTo(active(today) ? today : addDays(today, -1));
  let dayOffLeft = true;
  for (let day = mondayOf(today); day < today; day = addDays(day, 1)) if (current > 0 && day > start && !(day in log)) dayOffLeft = false;

  const longest = Math.max(0, ...Object.keys(log).filter(active).map((day) => upTo(day).length));
  return { current, longest, dayOffLeft };
}

export interface ActivityCell {
  day: string;
  count: number;
  future: boolean;
}

/** Columns of 7 days, Monday first; the last column holds today */
export function buildActivityWeeks(log: ActivityLog, today: string, weeks: number): ActivityCell[][] {
  const start = addDays(mondayOf(today), -(weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, w * 7 + i);
      return { day, count: log[day] ?? 0, future: day > today };
    }),
  );
}
