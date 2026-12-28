const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar day as YYYY-MM-DD */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Calendar-day arithmetic in local time, so month ends and DST are safe */
export function addDays(isoDay: string, days: number): string {
  const [y, m, d] = isoDay.split("-").map(Number);
  return toIsoDay(new Date(y, m - 1, d + days));
}

/** A day as the student reads it, like "Dec 27" */
export function dayLabel(isoDay: string, weekday?: "short"): string {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday, month: "short", day: "numeric" });
}

/** The Monday of a day's week */
export function mondayOf(isoDay: string): string {
  const [y, m, d] = isoDay.split("-").map(Number);
  return addDays(isoDay, -((new Date(y, m - 1, d).getDay() + 6) % 7));
}

/** In the same Monday-to-Sunday week as now, as the streak card shows it */
export const isThisWeek = (epochMs: number, now: Date): boolean => toIsoDay(new Date(epochMs)) >= mondayOf(toIsoDay(now));

export const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
