import { buildTestCount, MODULE_NUMBERS, parseBuildId, type ModuleNumber } from "../data/questions";
import type { SectionType } from "../data/schemas/question-schema";
import type { PracticeTest } from "../practice-test/store";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { suggestSection } from "./today";

/** The first set of a section that wasn't finished yet, or null when all were */
export function nextSet(runs: CompletedRunRecord[], section: SectionType): ModuleNumber | null {
  const done = new Set(runs.filter((run) => isFinished(run) && run.runType === section && !run.build).map((run) => run.moduleNumber ?? 1));
  return MODULE_NUMBERS.find((n) => !done.has(n)) ?? null;
}

/** What to take after a test: another of the same kind, never the one whose answers were just shown */
export function nextTest(runs: CompletedRunRecord[], section: SectionType, build: string | null | undefined) {
  if (!build) {
    const set = nextSet(runs, section);
    return set && { name: `Set ${set}`, moduleNumber: set, build: null };
  }
  const spec = parseBuildId(section, build);
  if (!spec) return null;
  const done = new Set(runs.filter((run) => isFinished(run) && run.runType === section).map((run) => run.build));
  for (let n = 1; n <= buildTestCount(section, spec.length, spec.level); n += 1) {
    const id = `${spec.level}-${spec.length}-${n}`;
    if (!done.has(id)) return { name: `test ${n}`, moduleNumber: 1 as ModuleNumber, build: id };
  }
  return null;
}

export type NextUp =
  | { kind: "test"; section: SectionType; moduleNumber: ModuleNumber; build: string | null }
  | { kind: "full"; underway: boolean };

const WEEK_MS = 7 * 86_400_000;

/**
 * The test to take today, never one already taken: the sets, then a full practice test. In the week after a full
 * one, medium tests, which are nearest to the real mix.
 */
export function nextUp(runs: CompletedRunRecord[], tests: PracticeTest[], now: Date): NextUp {
  if (tests.some((test) => test.completedAtEpochMs === undefined)) return { kind: "full", underway: true };
  const least = suggestSection(runs, now);
  const sections: SectionType[] = [least, least === "rw" ? "math" : "rw"];
  const tookFull = tests.some(
    (test) => test.sections.length === 2 && (test.completedAtEpochMs ?? 0) >= now.getTime() - WEEK_MS,
  );
  for (const build of tookFull ? [null, "medium-module-1"] : [null]) {
    for (const section of sections) {
      const test = nextTest(runs, section, build);
      if (test) return { kind: "test", section, moduleNumber: test.moduleNumber, build: test.build };
    }
  }
  return { kind: "full", underway: false };
}
