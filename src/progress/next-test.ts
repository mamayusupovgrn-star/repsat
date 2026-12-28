import { buildTestCount, DIFFICULTY_LEVELS, getBankInfo, MODULE_NUMBERS, parseBuildId, type ModuleNumber, type TestLength } from "../data/questions";
import type { DifficultyLevel, SectionType } from "../data/schemas/question-schema";
import type { PracticeTest } from "../practice-test/store";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { otherSection, suggestSection } from "./today";

/** The first set of a section that wasn't finished yet, or null when all were */
export function nextSet(runs: CompletedRunRecord[], section: SectionType): ModuleNumber | null {
  const done = new Set(runs.filter((run) => isFinished(run) && run.runType === section && !run.build).map((run) => run.moduleNumber ?? 1));
  return MODULE_NUMBERS.find((n) => !done.has(n)) ?? null;
}

/**
 * The number of the next built test of a kind, or null when all were taken. Short and module tests are cut from the
 * same questions, so it is the first one with the fewest questions from the tests already taken.
 */
export function nextBuilt(runs: CompletedRunRecord[], section: SectionType, level: DifficultyLevel, length: TestLength): number | null {
  const own = runs.filter((run) => run.runType === section);
  const done = new Set(own.filter(isFinished).map((run) => run.build));
  const met = new Set(own.flatMap((run) => Object.keys(run.submittedAnswers)));
  let best: number | null = null;
  let fewest = Infinity;
  for (let n = 1; n <= buildTestCount(section, length, level) && fewest > 0; n += 1) {
    const id = `${level}-${length}-${n}`;
    if (done.has(id)) continue;
    const repeats = getBankInfo(section, 1, id).questions.filter((q) => met.has(q.id)).length;
    if (repeats < fewest) [best, fewest] = [n, repeats];
  }
  return best;
}

/**
 * What to take after a test: another of the same kind, never the one whose answers were just shown.
 * With less than half of a medium or hard one right, a level easier.
 */
export function nextTest(
  runs: CompletedRunRecord[],
  section: SectionType,
  build: string | null | undefined,
  accuracy: number | null = null,
) {
  if (!build) {
    const set = nextSet(runs, section);
    return set && { name: `Set ${set}`, moduleNumber: set, build: null };
  }
  const spec = parseBuildId(section, build);
  if (!spec) return null;
  const easier = accuracy !== null && accuracy < 50 ? DIFFICULTY_LEVELS[DIFFICULTY_LEVELS.indexOf(spec.level) - 1] : undefined;
  for (const level of easier ? [easier, spec.level] : [spec.level]) {
    const n = nextBuilt(runs, section, level, spec.length);
    if (n === null) continue;
    return {
      name: level === spec.level ? `test ${n}` : `${level} test ${n}`,
      moduleNumber: 1 as ModuleNumber,
      build: `${level}-${spec.length}-${n}`,
    };
  }
  return null;
}

export type NextUp =
  | { kind: "test"; section: SectionType; moduleNumber: ModuleNumber; build: string | null }
  | { kind: "full"; underway: boolean };

const WEEK_MS = 7 * 86_400_000;

/**
 * The test to take today, never one already taken: the sets, then a full practice test. In the week after a full
 * one, medium tests, which are nearest to the real mix. It starts with the section taken least, unless told another.
 * `kind` asks for a full one before the sets are done, or for a module after them.
 */
export function nextUp(runs: CompletedRunRecord[], tests: PracticeTest[], now: Date, first = suggestSection(runs, now), kind?: "module" | "full" | null): NextUp {
  if (tests.some((test) => test.completedAtEpochMs === undefined)) return { kind: "full", underway: true };
  if (kind === "full") return { kind, underway: false };
  const sections: SectionType[] = [first, otherSection(first)];
  const tookFull = tests.some(
    (test) => test.sections.length === 2 && (test.completedAtEpochMs ?? 0) >= now.getTime() - WEEK_MS,
  );
  for (const build of tookFull || kind === "module" ? [null, "medium-module-1"] : [null]) {
    for (const section of sections) {
      const test = nextTest(runs, section, build);
      if (test) return { kind: "test", section, moduleNumber: test.moduleNumber, build: test.build };
    }
  }
  return { kind: "full", underway: false };
}
