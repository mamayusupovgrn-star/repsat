import type { CompletedRunRecord } from "../storage/storage-schema";

export function greetingFor(date: Date): "Good morning" | "Good afternoon" | "Good evening" {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** How many tests of each section were finished in the last 7 days */
export function testsThisWeek(runs: CompletedRunRecord[], now: Date) {
  const recent = runs.filter((run) => run.completedAtEpochMs >= now.getTime() - 7 * 86_400_000);
  const count = (section: "rw" | "math") => recent.filter((run) => run.runType === section).length;
  return { rw: count("rw"), math: count("math") };
}

/** The section with fewer runs in the last 7 days; a tie goes to R&W */
export function suggestSection(runs: CompletedRunRecord[], now: Date): "rw" | "math" {
  const { rw, math } = testsThisWeek(runs, now);
  return math < rw ? "math" : "rw";
}
