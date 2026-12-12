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

export const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
