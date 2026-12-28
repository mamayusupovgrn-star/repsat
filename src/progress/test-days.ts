import { loadPracticeTests } from "../practice-test/store";
import { isFinished } from "../storage/storage-schema";
import { loadRunHistory, loadTestDate } from "../storage/storage-service";
import { loadActivity } from "./activity";
import { addDays, toIsoDay } from "./dates";

/** A module takes the place of the skill on the sixth day of practice since the last one: about once a week */
const DAYS_BETWEEN = 5;

/** Days until the SAT; Infinity without a date ahead */
function daysLeft(day: string): number {
  const date = loadTestDate();
  return date && date >= day ? Math.round((Date.parse(date) - Date.parse(day)) / 86_400_000) : Infinity;
}

/** The last days before the SAT are for what the student has met: no long test, and nothing piles up */
export const isLastDays = (day: string): boolean => daysLeft(day) <= 3;

/** About a week before the SAT is the time for a full practice test, unless one was taken in the week before */
export function isFullTestTime(day: string): boolean {
  const left = daysLeft(day);
  if (left < 4 || left > 10) return false;
  return !loadPracticeTests().some(({ sections, completedAtEpochMs }) => {
    if (sections.length < 2 || completedAtEpochMs === undefined) return false;
    const on = toIsoDay(new Date(completedAtEpochMs));
    return on > addDays(day, -7) && on < day;
  });
}

/**
 * The test a day asks for by itself. Told by the days before it, so that the day doesn't change once the test is taken.
 * Two hours are for a weekend. A module that is left out is asked for again after as many days, not every day.
 */
export function testToAsk(day: string): "module" | "full" | null {
  const active = Object.entries(loadActivity()).flatMap(([on, count]) => (count > 0 && on < day ? [on] : []));
  if (active.length === 0) return null;
  if (daysLeft(day) <= 10) return isFullTestTime(day) && [0, 6].includes(new Date(day).getUTCDay()) ? "full" : null;
  const modules = loadRunHistory().runs.filter((run) => isFinished(run) && !run.build?.includes("-short-"));
  const last = modules.map((run) => toIsoDay(new Date(run.completedAtEpochMs))).filter((on) => on < day).sort().at(-1) ?? "";
  return active.filter((on) => on > last).length % (DAYS_BETWEEN + 1) === DAYS_BETWEEN ? "module" : null;
}
