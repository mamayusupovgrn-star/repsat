import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TOTAL_QUESTION_COUNT } from "../src/data/catalog";
import { getBankInfo } from "../src/data/questions";
import { WORDS } from "../src/data/words";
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
  // Measured on test students, as the account stores them: text inside JSON, so each quote mark counts twice
  const [run, test, answer, mistake, learned, word, day] = [1420, 3470, 86, 107, 28, 75, 100];
  // Every question answered with half of them still waiting as mistakes, every word, and a year of daily questions.
  // It takes eight out of ten waiting to reach the limit.
  const half = TOTAL_QUESTION_COUNT / 2;
  const questions = TOTAL_QUESTION_COUNT * answer + half * mistake + half * learned;
  expect(MAX_SAVED_TESTS * 4).toBeGreaterThanOrEqual(MAX_SAVED_RUNS);
  expect(MAX_SAVED_RUNS * run + MAX_SAVED_TESTS * test + questions + WORDS.length * word + 365 * day).toBeLessThan(1_048_576 - 50_000);
});
