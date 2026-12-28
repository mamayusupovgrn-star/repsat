import { SAT_TEST_DATES } from "../config/sat-dates";
import { addDays } from "./dates";

/** The days around the SAT, when Today asks for little or nothing */
export type SatMoment = "before" | "test" | "after";

/** `after` lasts a week, for a student who doesn't open Repset the next morning */
export function satMoment(testDate: string | null, today: string): SatMoment | null {
  if (!testDate) return null;
  if (testDate === today) return "test";
  if (testDate === addDays(today, 1)) return "before";
  return testDate < today && testDate >= addDays(today, -7) ? "after" : null;
}

/** A weekend SAT is in the morning; any other date is a School Day */
export const isWeekendSat = (testDate: string): boolean => SAT_TEST_DATES.some(({ date }) => date === testDate);

/** On test day: whether everyone is done by now, extra time too. A School Day can start later. */
export const isSatOver = (testDate: string, now: Date): boolean => now.getHours() >= (isWeekendSat(testDate) ? 13 : 16);

/** What was ticked and closed around one test date, in this browser only */
const SAT_DAYS_KEY = "repsat:v1:sat-days";

interface SatDays {
  packed: string[];
  /** The student has seen the page after the test and gone on */
  over: boolean;
}

export function loadSatDays(testDate: string | null): SatDays {
  try {
    const raw = JSON.parse(localStorage.getItem(SAT_DAYS_KEY) ?? "null");
    if (raw?.date === testDate) return { packed: Array.isArray(raw.packed) ? raw.packed : [], over: raw.over === true };
  } catch {
    // unreadable or blocked: as if nothing was ticked
  }
  return { packed: [], over: false };
}

/** The SAT is tomorrow, today or just behind, and the student hasn't gone on: Repset asks for little or nothing */
export const isResting = (testDate: string | null, today: string): boolean =>
  satMoment(testDate, today) !== null && !loadSatDays(testDate).over;

export function saveSatDays(testDate: string, changes: Partial<SatDays>): void {
  try {
    localStorage.setItem(SAT_DAYS_KEY, JSON.stringify({ date: testDate, ...loadSatDays(testDate), ...changes }));
  } catch {
    // storage full or blocked: the ticks last until the page is left
  }
}
