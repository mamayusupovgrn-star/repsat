import { describe, expect, it } from "vitest";
import type { RunSubmissionResult } from "../src/engine/scoring-engine";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { loadActivity } from "../src/progress/activity";
import { toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, backfillMistakes, dueMistakeIds, loadMistakes, removeMistake, restoreMistake } from "../src/progress/mistakes";
import { recordRunPractice } from "../src/progress/record";

describe("mistake boxes", () => {
  it("removes an entry and restores it exactly", () => {
    addMistakes(["A", "B"], "2027-01-10");
    answerMistake("A", true, "2027-01-10");
    const entry = removeMistake("A");
    expect(entry).toEqual({ box: 2, dueOn: "2027-01-13", addedOn: "2027-01-10", reviewedOn: "2027-01-10" });
    expect(loadMistakes().A).toBeUndefined();
    expect(loadMistakes().B).toBeDefined();
    restoreMistake("A", entry!);
    expect(loadMistakes().A).toEqual(entry);
    expect(removeMistake("missing")).toBeUndefined();
  });

  it("puts a new mistake in box 1, due today", () => {
    addMistakes(["A"], "2027-01-10");
    expect(dueMistakeIds(loadMistakes(), "2027-01-10")).toEqual(["A"]);
    expect(loadMistakes().A).toEqual({ box: 1, dueOn: "2027-01-10", addedOn: "2027-01-10" });
  });

  it("moves up 3 then 7 days, then masters", () => {
    addMistakes(["A"], "2027-01-10");
    expect(answerMistake("A", true, "2027-01-10")).toBe("promoted");
    expect(loadMistakes().A).toMatchObject({ box: 2, dueOn: "2027-01-13" });
    expect(dueMistakeIds(loadMistakes(), "2027-01-12")).toEqual([]);

    expect(answerMistake("A", true, "2027-01-13")).toBe("promoted");
    expect(loadMistakes().A).toMatchObject({ box: 3, dueOn: "2027-01-20" });

    expect(answerMistake("A", true, "2027-01-20")).toBe("mastered");
    expect(loadMistakes().A).toBeUndefined();
  });

  it("goes back to box 1, due tomorrow, after a wrong answer", () => {
    addMistakes(["A"], "2027-01-10");
    answerMistake("A", true, "2027-01-10");
    answerMistake("A", true, "2027-01-13");
    expect(answerMistake("A", false, "2027-01-31")).toBe("reset");
    expect(loadMistakes().A).toMatchObject({ box: 1, dueOn: "2027-02-01" });
  });

  it("resets an entry missed again, keeping when it was first added", () => {
    addMistakes(["A"], "2027-01-10");
    answerMistake("A", true, "2027-01-10");
    answerMistake("A", true, "2027-01-13");
    addMistakes(["A"], "2027-01-15");
    expect(loadMistakes().A).toEqual({ box: 1, dueOn: "2027-01-15", addedOn: "2027-01-10", reviewedOn: "2027-01-13" });
  });

  it("orders due ids by due date, then added date", () => {
    addMistakes(["B"], "2027-01-09");
    addMistakes(["A"], "2027-01-08");
    addMistakes(["C"], "2027-01-09");
    expect(dueMistakeIds(loadMistakes(), "2027-01-10")).toEqual(["A", "B", "C"]);
  });

  it("survives bad storage", () => {
    localStorage.setItem("repsat:v1:mistakes", "{bad");
    expect(loadMistakes()).toEqual({});
    expect(answerMistake("nope", true, "2027-01-10")).toBe("reset");
    localStorage.setItem(
      "repsat:v1:mistakes",
      JSON.stringify({ ok: { box: 2, dueOn: "2027-01-10", addedOn: "2027-01-01" }, bad: { box: 9, dueOn: "x" } }),
    );
    expect(Object.keys(loadMistakes())).toEqual(["ok"]);
  });
});

function savedRun(runId: string, answers: Record<string, string | null>): CompletedRunRecord {
  return {
    schemaVersion: 1,
    runId,
    runType: "math",
    moduleTitle: "Math Module",
    timingMode: "timed",
    completedAtEpochMs: 1_800_000_000_000,
    elapsedSeconds: 600,
    expiredByTimer: false,
    totalQuestions: 22,
    correctCount: 0,
    accuracyPercent: 0,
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
  };
}

describe("backfillMistakes", () => {
  it("uses each question's newest result", async () => {
    const { getQuestionBank } = await import("../src/data/questions");
    const [q0, q1] = getQuestionBank("math").questions;
    const right = (q: typeof q0) => (q.type === "mcq" ? q.correctAnswer : q.acceptedAnswers.displayAnswer.split(" ")[0]);
    const newest = savedRun("new", { [q0.id]: right(q0), [q1.id]: null });
    const older = savedRun("old", { [q0.id]: null, [q1.id]: right(q1) });
    backfillMistakes([newest, older], "2027-01-10");
    expect(Object.keys(loadMistakes())).toEqual([q1.id]);
  });

  it("only runs when the queue was never written", () => {
    addMistakes(["A"], "2027-01-10");
    backfillMistakes([savedRun("new", { X: null })], "2027-01-10");
    expect(Object.keys(loadMistakes())).toEqual(["A"]);
  });
});

describe("recordRunPractice", () => {
  it("queues every question not answered correctly and logs the activity", () => {
    const outcome = (questionId: string, o: "correct" | "incorrect" | "unanswered") => ({
      questionId,
      outcome: o,
    });
    const result = {
      totalQuestions: 4,
      questionResults: [
        outcome("Q1", "incorrect"),
        outcome("Q2", "incorrect"),
        outcome("Q3", "unanswered"),
        outcome("Q4", "correct"),
      ],
    } as unknown as RunSubmissionResult;
    const now = new Date(2027, 0, 10, 15);
    recordRunPractice(result, now);
    expect(Object.keys(loadMistakes()).sort()).toEqual(["Q1", "Q2", "Q3"]);
    expect(loadActivity()[toIsoDay(now)]).toBe(4);
  });

  it("brings the misses back the next day, not the same evening", () => {
    const result = { totalQuestions: 1, questionResults: [{ questionId: "Q1", outcome: "incorrect" }] } as unknown as RunSubmissionResult;
    recordRunPractice(result, new Date(2027, 0, 10, 15));
    expect(loadMistakes().Q1).toMatchObject({ box: 1, dueOn: "2027-01-11", addedOn: "2027-01-10" });
  });

  it("counts from the day it was taken when the clock ran out while the student was away", () => {
    const result = {
      totalQuestions: 2,
      answeredCount: 1,
      correctCount: null,
      questionResults: [{ questionId: "Q1", outcome: "incorrect" }, { questionId: "Q2", outcome: "unanswered" }],
    } as unknown as RunSubmissionResult;
    recordRunPractice(result, new Date(2027, 0, 12, 9), new Date(2027, 0, 10, 15));
    expect(loadMistakes()).toEqual({ Q1: { box: 1, dueOn: "2027-01-11", addedOn: "2027-01-10" } });
  });
});
