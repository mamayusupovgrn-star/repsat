import { describe, expect, it } from "vitest";
import { getQuestionBank } from "../src/data/questions";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import {
  accuracyLabel,
  accuracyTone,
  buildDifficultyStats,
  buildDomainStats,
  buildPracticeStats,
} from "../src/progress/stats";

const mathQuestions = getQuestionBank("math").questions;

function mathRun(answers: Record<string, string | null>, overrides: Partial<CompletedRunRecord> = {}): CompletedRunRecord {
  return {
    schemaVersion: 1,
    runId: "run-1",
    runType: "math",
    moduleTitle: "Math Module",
    timingMode: "timed",
    completedAtEpochMs: 1_800_000_000_000,
    elapsedSeconds: 1200,
    expiredByTimer: false,
    totalQuestions: 22,
    correctCount: 1,
    accuracyPercent: 4.5,
    toolUsage: {
      usedNavigation: false,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 0,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    submittedAnswers: answers,
    ...overrides,
  };
}

function correctAnswerFor(index: number): string {
  const q = mathQuestions[index];
  return q.type === "mcq" ? q.correctAnswer : q.acceptedAnswers.displayAnswer.split(" ")[0];
}

/** Every math question unanswered except q0, which is correct */
function onlyFirstCorrect(): Record<string, string | null> {
  const answers: Record<string, string | null> = {};
  mathQuestions.forEach((q) => (answers[q.id] = null));
  answers[mathQuestions[0].id] = correctAnswerFor(0);
  return answers;
}

describe("buildDomainStats", () => {
  it("grades saved answers per domain, sorted weakest first", () => {
    const stats = buildDomainStats([mathRun(onlyFirstCorrect())]);
    const firstDomain = mathQuestions[0].domain;
    expect(stats.find((s) => s.domain === firstDomain)?.correct).toBe(1);
    stats.filter((s) => s.domain !== firstDomain).forEach((s) => expect(s.correct).toBe(0));
    const accuracies = stats.map((s) => s.accuracy);
    expect(accuracies).toEqual([...accuracies].sort((a, b) => a - b));
    stats.forEach((s) => expect(s.section).toBe("math"));
  });

  it("skips question ids that are no longer in the bank", () => {
    const stats = buildDomainStats([mathRun({ ...onlyFirstCorrect(), "ZZ-99": "A" })]);
    expect(stats.reduce((sum, s) => sum + s.attempted, 0)).toBe(22);
  });
});

describe("accuracy tone and label", () => {
  it("uses the 60 / 80 thresholds", () => {
    expect(accuracyTone(59)).toBe("low");
    expect(accuracyTone(60)).toBe("mid");
    expect(accuracyTone(80)).toBe("high");
    expect(accuracyLabel(59)).toBe("Needs work");
    expect(accuracyLabel(79)).toBe("On track");
    expect(accuracyLabel(80)).toBe("Strong");
  });
});

describe("buildPracticeStats", () => {
  it("is empty with no history", () => {
    expect(buildPracticeStats([])).toEqual({ runs: 0, seconds: 0, accuracy: null, pace: { rw: null, math: null } });
  });

  it("computes pace as total time over questions", () => {
    const stats = buildPracticeStats([mathRun(onlyFirstCorrect(), { elapsedSeconds: 2200 })]);
    expect(stats.pace.math).toBe(100);
    expect(stats.pace.rw).toBeNull();
    expect(stats.runs).toBe(1);
    expect(stats.seconds).toBe(2200);
  });
});

describe("buildDifficultyStats", () => {
  it("has null accuracy for every level with no history", () => {
    const stats = buildDifficultyStats([]);
    expect(stats.easy.accuracy).toBeNull();
    expect(stats.medium.accuracy).toBeNull();
    expect(stats.hard.accuracy).toBeNull();
  });
});
