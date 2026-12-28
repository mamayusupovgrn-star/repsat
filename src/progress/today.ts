import type { SectionType } from "../data/schemas/question-schema";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { isThisWeek } from "./dates";

export function greetingFor(date: Date): "Good morning" | "Good afternoon" | "Good evening" {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** How many tests of each section were finished since Monday */
export function testsThisWeek(runs: CompletedRunRecord[], now: Date) {
  const recent = runs.filter((run) => isFinished(run) && isThisWeek(run.completedAtEpochMs, now));
  const count = (section: "rw" | "math") => recent.filter((run) => run.runType === section).length;
  return { rw: count("rw"), math: count("math") };
}

export const otherSection = (section: SectionType): SectionType => (section === "rw" ? "math" : "rw");

/** The section with fewer runs this week; a tie goes to the one taken longer ago, then to R&W */
export function suggestSection(runs: CompletedRunRecord[], now: Date): "rw" | "math" {
  const { rw, math } = testsThisWeek(runs, now);
  if (rw !== math) return math < rw ? "math" : "rw";
  const last = (section: "rw" | "math") =>
    Math.max(0, ...runs.filter((run) => isFinished(run) && run.runType === section).map((run) => run.completedAtEpochMs));
  return last("math") < last("rw") ? "math" : "rw";
}
