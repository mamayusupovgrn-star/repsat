import type { CompletedRunRecord } from "../storage/storage-schema";

export function greetingFor(date: Date): "Good morning" | "Good afternoon" | "Good evening" {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** The section with fewer runs in the last 7 days; a tie goes to R&W */
export function suggestSection(runs: CompletedRunRecord[], now: Date): "rw" | "math" {
  const weekAgo = now.getTime() - 7 * 86_400_000;
  const recent = runs.filter((run) => run.completedAtEpochMs >= weekAgo);
  const count = (section: "rw" | "math") => recent.filter((run) => run.runType === section).length;
  return count("math") < count("rw") ? "math" : "rw";
}
