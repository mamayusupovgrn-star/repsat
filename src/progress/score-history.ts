import type { SectionType } from "../data/schemas/question-schema";
import { type PracticeTest, practiceTestResult } from "../practice-test/store";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { estimateModuleScore, type ScoreEstimate } from "./sat-estimate";

export interface ScorePoint extends ScoreEstimate {
  atEpochMs: number;
}

export type ScoreHistory = Record<SectionType | "total", ScorePoint[]>;

/** The SAT score one saved run gives by itself. A built test or a full test's module (both have a build) gives none. */
export function runScore(run: CompletedRunRecord): ScoreEstimate | null {
  if (run.runType === "intro" || run.build || run.correctCount === null) return null;
  return estimateModuleScore(run.runType, run.correctCount, run.totalQuestions);
}

/** What to show beside a run: its score, or its right answers when it has none */
export function runResult(run: CompletedRunRecord): string {
  if (!isFinished(run)) return "Not finished";
  return String(runScore(run)?.score ?? `${run.correctCount}/${run.totalQuestions}`);
}

/**
 * Every score so far, oldest first. The total starts once both sections have a score, and then moves
 * with whichever was taken last. A full test counts while its modules are in the history, so clearing
 * the history clears its score too.
 */
export function buildScoreHistory(runs: CompletedRunRecord[], tests: PracticeTest[]): ScoreHistory {
  const saved = new Set(runs.map((run) => run.runId));
  const events: Array<{ atEpochMs: number; sections: Array<{ section: SectionType } & ScoreEstimate> }> = [];
  for (const run of runs) {
    const estimate = runScore(run);
    if (estimate) events.push({ atEpochMs: run.completedAtEpochMs, sections: [{ section: run.runType as SectionType, ...estimate }] });
  }
  for (const test of tests) {
    if (test.completedAtEpochMs === undefined) continue;
    if (!Object.values(test.modules).every((module) => module.runId && saved.has(module.runId))) continue;
    events.push({ atEpochMs: test.completedAtEpochMs, sections: practiceTestResult(test).sections });
  }
  events.sort((a, b) => a.atEpochMs - b.atEpochMs);

  const history: ScoreHistory = { rw: [], math: [], total: [] };
  for (const { atEpochMs, sections } of events) {
    for (const { section, score, low, high } of sections) history[section].push({ atEpochMs, score, low, high });
    const rw = history.rw.at(-1);
    const math = history.math.at(-1);
    if (rw && math) history.total.push({ atEpochMs, score: rw.score + math.score, low: rw.low + math.low, high: rw.high + math.high });
  }
  return history;
}
