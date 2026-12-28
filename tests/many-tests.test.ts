import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getBankInfo } from "../src/data/questions";
import { loadPracticeTests, moduleBuild, recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import { nextSet } from "../src/progress/next-test";
import { buildScoreHistory } from "../src/progress/score-history";
import { listTests } from "../src/progress/test-list";
import { MAX_SAVED_RUNS, MAX_SAVED_TESTS } from "../src/storage/storage-schema";
import { loadRunHistory, saveCompletedRun } from "../src/storage/storage-service";
import { validRun } from "./sync-helpers";

const START = new Date(2026, 9, 1, 12).getTime();
const DAY = 86_400_000;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
});
afterEach(() => vi.useRealTimers());

it("a student with 25 full tests keeps the first score, every test, and is not offered Set 1 again", () => {
  const { questions } = getBankInfo("rw", 1);
  saveCompletedRun({ ...validRun("first", START), totalQuestions: questions.length, correctCount: 9, submittedAnswers: Object.fromEntries(questions.map(({ id }) => [id, "A"])) });
  for (let n = 1; n <= 25; n += 1) {
    startPracticeTest(["rw", "math"], "timed", START + n * DAY);
    for (const section of ["rw", "math"] as const) {
      for (const stage of [1, 2] as const) {
        const ids = loadPracticeTests()[0].modules[`${section}-${stage}`]!.questionIds;
        const answers = Object.fromEntries(ids.map((id) => [id, "A"]));
        const runId = `t${n}-${section}-${stage}`;
        saveCompletedRun({ ...validRun(runId, START + n * DAY), runType: section, build: moduleBuild(stage), submittedAnswers: answers });
        recordPracticeModule(section, stage, answers, START + n * DAY, runId);
      }
    }
  }
  const { runs } = loadRunHistory();
  expect(listTests(runs, loadPracticeTests())).toHaveLength(26);
  expect(buildScoreHistory(runs, loadPracticeTests()).rw[0].atEpochMs).toBe(START);
  expect(nextSet(runs, "rw")).toBe(2);
});

it("everything that can be saved still fits an account's 1 MB", () => {
  // The sizes of a real full module, a full test, an answer and a mistake, as the account stores them, and every question of the site
  const [run, test, entry] = [1400, 3200, 2 * 95];
  expect(MAX_SAVED_TESTS * 4).toBeGreaterThanOrEqual(MAX_SAVED_RUNS);
  expect(MAX_SAVED_RUNS * run + MAX_SAVED_TESTS * test + 3418 * entry).toBeLessThan(1_048_576 - 50_000);
});
