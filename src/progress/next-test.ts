import { buildTestCount, MODULE_NUMBERS, parseBuildId, type ModuleNumber } from "../data/questions";
import type { SectionType } from "../data/schemas/question-schema";
import type { CompletedRunRecord } from "../storage/storage-schema";

/** The first set of a section that wasn't finished yet, or null when all were */
export function nextSet(runs: CompletedRunRecord[], section: SectionType): ModuleNumber | null {
  const done = new Set(runs.filter((run) => run.runType === section && !run.build).map((run) => run.moduleNumber ?? 1));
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
  const done = new Set(runs.filter((run) => run.runType === section).map((run) => run.build));
  for (let n = 1; n <= buildTestCount(section, spec.length, spec.level); n += 1) {
    const id = `${spec.level}-${spec.length}-${n}`;
    if (!done.has(id)) return { name: `test ${n}`, moduleNumber: 1 as ModuleNumber, build: id };
  }
  return null;
}
