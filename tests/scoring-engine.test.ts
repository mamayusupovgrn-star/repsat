import { describe, expect, it } from "vitest";
import { getQuestionBank } from "../src/data/questions";
import type { QuestionBank } from "../src/data/schemas/question-schema";
import {
  gradeSingleQuestion,
  scoreCompletedRun,
} from "../src/engine/scoring-engine";

describe("scoring-engine", () => {
  it("grades a mixed Math bank accurately (MCQ + Grid-In fractions, decimals, blanks, and 1-decimal percentage)", () => {
    const math = getQuestionBank("math");
    const mathBank = { ...math, questions: [...math.questions].sort((a, b) => a.id.localeCompare(b.id)) };
    // M1-01: MCQ ("B")
    // M1-02: Grid-In ("-1/3", acceptedDecimals: ["-0.333", "-.333", "-.3333"])
    // M1-03: MCQ ("B")
    // M1-04: MCQ ("B")
    // M1-05: MCQ ("A")
    // M1-06: Grid-In ("5/2", acceptedDecimals: ["2.5"])
    const customBank: QuestionBank = {
      ...mathBank,
      questions: [
        ...mathBank.questions.slice(0, 5),
        {
          ...mathBank.questions[5],
          id: "M1-06",
          type: "grid-in",
          acceptedAnswers: {
            exactRational: "1/2",
            acceptedDecimals: ["0.5", ".5"],
            displayAnswer: "1/2 (or 0.5)",
          },
        } as typeof mathBank.questions[5],
      ],
    };

    // Equivalent grid-in variants all grade correct via gradeSingleQuestion
    expect(gradeSingleQuestion(customBank.questions[5], "1/2").outcome).toBe(
      "correct",
    );
    expect(gradeSingleQuestion(customBank.questions[5], ".5").outcome).toBe(
      "correct",
    );
    expect(gradeSingleQuestion(customBank.questions[5], "2/4").outcome).toBe(
      "correct",
    );
    expect(gradeSingleQuestion(mathBank.questions[1], "-.3333").outcome).toBe(
      "correct",
    );
    expect(gradeSingleQuestion(mathBank.questions[1], "   ").outcome).toBe(
      "unanswered",
    );
    expect(gradeSingleQuestion(mathBank.questions[1], "1/3").outcome).toBe(
      "incorrect",
    );

    const start = 1_700_000_000_000;
    // 4 correct out of 6 -> 66.7%, 1 incorrect, 1 unanswered ("   "), 2 flagged
    const result = scoreCompletedRun({
      bank: customBank,
      timingMode: "timed",
      attempts: {
        "M1-01": { answer: "B", flagged: true }, // correct
        "M1-02": { answer: "-.3333", flagged: false }, // correct
        "M1-03": { answer: "A", flagged: true }, // incorrect
        "M1-04": { answer: "   ", flagged: false }, // unanswered
        "M1-05": { answer: "A", flagged: false }, // correct
        "M1-06": { answer: "2/4", flagged: false }, // correct
      },
      startedAtEpochMs: start,
      submittedAtEpochMs: start + 180_000,
      expiredByTimer: false,
    });

    expect(result.totalQuestions).toBe(6);
    expect(result.answeredCount).toBe(5);
    expect(result.unansweredCount).toBe(1);
    expect(result.flaggedCount).toBe(2);
    expect(result.correctCount).toBe(4);
    expect(result.accuracyPercent).toBe(66.7);
    expect(result.elapsedSeconds).toBe(180);
    expect(result.averageSecondsPerQuestion).toBe(30);
    expect(result.expiredByTimer).toBe(false);
    expect(result.questionResults[1].correctAnswerDisplay).toBe("-1/3 (or -0.333)");
    expect(result.questionResults[3].outcome).toBe("unanswered");
    expect(result.questionResults[3].submittedAnswer).toBeNull();
  });

  it("returns null score and accuracyPercent for Intro Mini-Run while populating questionResults", () => {
    const introBank = getQuestionBank("intro");
    const start = 1_700_000_000_000;

    const result = scoreCompletedRun({
      bank: introBank,
      timingMode: "untimed",
      attempts: {
        "INTRO-01": { answer: "B", flagged: false }, // correct
        "INTRO-02": { answer: "B", flagged: true }, // incorrect
        "INTRO-03": { answer: null, flagged: false }, // unanswered
        "INTRO-04": { answer: ".75", flagged: false }, // correct
      },
      startedAtEpochMs: start,
      submittedAtEpochMs: start + 240_000,
      expiredByTimer: false,
    });

    expect(result.runType).toBe("intro");
    expect(result.correctCount).toBeNull();
    expect(result.accuracyPercent).toBeNull();
    expect(result.answeredCount).toBe(3);
    expect(result.unansweredCount).toBe(1);
    expect(result.flaggedCount).toBe(1);
    expect(result.elapsedSeconds).toBe(240);
    expect(result.averageSecondsPerQuestion).toBe(60);
    expect(result.questionResults.map((r) => r.outcome)).toEqual([
      "correct",
      "incorrect",
      "unanswered",
      "correct",
    ]);
  });

  it("clamps timed elapsedSeconds to defaultDurationSeconds when submitted past deadline, but not in untimed mode", () => {
    const rwBank = getQuestionBank("rw"); // defaultDurationSeconds = 1920
    const start = 1_700_000_000_000;

    const timedPastDeadline = scoreCompletedRun({
      bank: rwBank,
      timingMode: "timed",
      attempts: {},
      startedAtEpochMs: start,
      submittedAtEpochMs: start + 2_500_000, // 2500s > 1920s
      expiredByTimer: true,
    });

    expect(timedPastDeadline.elapsedSeconds).toBe(1920);
    expect(timedPastDeadline.expiredByTimer).toBe(true);

    const untimedLongRun = scoreCompletedRun({
      bank: rwBank,
      timingMode: "untimed",
      attempts: {},
      startedAtEpochMs: start,
      submittedAtEpochMs: start + 2_500_000,
      expiredByTimer: false,
    });

    expect(untimedLongRun.elapsedSeconds).toBe(2500);
    expect(untimedLongRun.expiredByTimer).toBe(false);
  });
});
