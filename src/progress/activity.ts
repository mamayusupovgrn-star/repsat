import { ACTIVITY_STORAGE_KEY, answeredIn, type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { addDays, ISO_DAY, toIsoDay } from "./dates";

/** Questions answered per local day */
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

export function computeStreak(log: ActivityLog, today: string): { current: number; longest: number } {
  const active = (day: string) => (log[day] ?? 0) > 0;

  let current = 0;
  // today without practice yet does not break the streak
  for (let day = active(today) ? today : addDays(today, -1); active(day); day = addDays(day, -1)) current += 1;

  let longest = 0;
  for (const day of Object.keys(log).filter(active)) {
    if (active(addDays(day, -1))) continue; // not the start of a run
    let length = 0;
    for (let d = day; active(d); d = addDays(d, 1)) length += 1;
    longest = Math.max(longest, length);
  }
  return { current, longest };
}

export interface ActivityCell {
  day: string;
  count: number;
  future: boolean;
}

/** Columns of 7 days, Monday first; the last column holds today */
export function buildActivityWeeks(log: ActivityLog, today: string, weeks: number): ActivityCell[][] {
  const [y, m, d] = today.split("-").map(Number);
  const mondayOffset = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const start = addDays(today, -mondayOffset - (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, w * 7 + i);
      return { day, count: log[day] ?? 0, future: day > today };
    }),
  );
}
