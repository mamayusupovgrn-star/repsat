/**
 * Official SAT Weekend test dates (U.S. and international), from
 * https://satsuite.collegeboard.org/sat/dates-deadlines, checked 2026-12-07.
 * shortcut: hand-copied list; add the next season's dates when College Board publishes them.
 */
export interface SatTestDate {
  /** ISO date, local calendar day */
  date: string;
  /** Last day of regular registration, when published */
  registerBy?: string;
  /** College Board lists it as anticipated, not yet open for registration */
  anticipated?: boolean;
}

export const SAT_TEST_DATES: SatTestDate[] = [
  { date: "2027-03-06", registerBy: "2027-02-19" },
  { date: "2027-05-01", registerBy: "2027-04-16" },
  { date: "2027-06-05", registerBy: "2027-05-21" },
  { date: "2027-08-28", anticipated: true },
  { date: "2027-09-18", anticipated: true },
  { date: "2027-10-09", anticipated: true },
  { date: "2027-11-06", anticipated: true },
  { date: "2027-12-04", anticipated: true },
];

/** Dates still ahead of `now` (a test starts around 8 a.m. local time) */
export function upcomingTestDates(now: Date): SatTestDate[] {
  return SAT_TEST_DATES.filter((entry) => new Date(`${entry.date}T08:00`) > now);
}
