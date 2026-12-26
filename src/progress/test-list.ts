import { type PracticeTest, practiceTestResult, testName } from "../practice-test/store";
import { answeredIn, type CompletedRunRecord, isFinished, type TimingMode } from "../storage/storage-schema";
import { runScore, scoredTests } from "./score-history";

/** One test as the student took it: a full practice test is one, not its four modules */
export interface TestEntry {
  /** The saved run, or the full practice test */
  id: string;
  title: string;
  url: string;
  atEpochMs: number;
  timingMode: TimingMode;
  seconds: number;
  total: number;
  /** null for a test left until its clock ran out */
  correct: number | null;
  answered: number;
  /** The SAT score, where the test gives one */
  score: number | null;
  /** How full its tank is, 0 to 1 */
  level: number;
}

/** Tests saved before the sets had one name everywhere carry the old one, like "Math Module 2" */
const OLD_SET_NAME = /^(Reading & Writing|Math) Module(?: (\d))?$/;

function runEntry(run: CompletedRunRecord): TestEntry {
  const score = runScore(run)?.score ?? null;
  return {
    id: run.runId,
    title: run.moduleTitle.replace(OLD_SET_NAME, (_, section: string, set = "1") => `${section} · Set ${set}`),
    url: `/review/${run.runId}`,
    atEpochMs: run.completedAtEpochMs,
    timingMode: run.timingMode,
    seconds: run.elapsedSeconds,
    total: run.totalQuestions,
    correct: run.correctCount,
    answered: answeredIn(run.submittedAnswers),
    score,
    level: score === null ? (run.accuracyPercent ?? 0) / 100 : (score - 200) / 600,
  };
}

function fullEntry(test: PracticeTest, modules: CompletedRunRecord[]): TestEntry {
  const { sections, total } = practiceTestResult(test);
  const { score } = total ?? sections[0];
  const lowest = 200 * sections.length;
  const questions = sections.reduce((sum, section) => sum + section.total, 0);
  return {
    id: test.id,
    title: testName(test),
    url: `/test?id=${test.id}`,
    atEpochMs: test.completedAtEpochMs ?? test.startedAtEpochMs,
    timingMode: test.timingMode,
    seconds: modules.reduce((sum, run) => sum + run.elapsedSeconds, 0),
    total: questions,
    correct: sections.reduce((sum, section) => sum + section.correct, 0),
    answered: questions,
    score,
    level: (score - lowest) / (600 * sections.length),
  };
}

/** Every saved test, in the order of the runs (newest first) */
export function listTests(runs: CompletedRunRecord[], tests: PracticeTest[]): TestEntry[] {
  const full = scoredTests(runs, tests).map((test) => ({
    test,
    ids: new Set(Object.values(test.modules).map((module) => module.runId)),
  }));
  const listed = new Set<PracticeTest>();
  return runs.flatMap((run) => {
    const part = full.find(({ ids }) => ids.has(run.runId));
    if (!part) return [runEntry(run)];
    if (listed.has(part.test)) return [];
    listed.add(part.test);
    return [fullEntry(part.test, runs.filter(({ runId }) => part.ids.has(runId)))];
  });
}

export const isTaken = (entry: TestEntry) => isFinished({ correctCount: entry.correct });

/** What to show beside a test: its score, or its right answers when it has none */
export function testResult(entry: TestEntry): string {
  if (!isTaken(entry)) return "Not finished";
  return String(entry.score ?? `${entry.correct}/${entry.total}`);
}
