import { beforeEach, describe, expect, it } from "vitest";
import { POOL_TOPICS } from "../src/data/pool";
import { getQuestionBank } from "../src/data/questions";
import { poolQuestion } from "../src/practice-test/assemble";
import {
  currentPracticeTest,
  loadPracticeTests,
  nextStep,
  recordPracticeModule,
  skipPracticeBreak,
  startPracticeTest,
} from "../src/practice-test/store";
import { MISTAKES_STORAGE_KEY, TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";

const allRight = (ids: string[]) =>
  Object.fromEntries(
    ids.map((id) => {
      const q = poolQuestion(id)!;
      return [id, q.type === "mcq" ? q.correctAnswer : q.acceptedAnswers.displayAnswer];
    }),
  );

describe("a full practice test", () => {
  beforeEach(() => localStorage.clear());

  it("runs RW Module 1 → harder Module 2 → break → Math → done", () => {
    const t0 = 1_800_000_000_000;
    const test = startPracticeTest(["rw", "math"], "timed", t0);
    expect(nextStep(test, t0)).toEqual({ kind: "module", section: "rw", stage: 1 });

    const bank = getQuestionBank("rw", 1, "pt-1");
    expect(bank.title).toBe("Practice test · Reading and Writing · Module 1");
    expect(bank.questions).toHaveLength(27);
    expect(bank.defaultDurationSeconds).toBe(32 * 60);

    const rw1 = test.modules["rw-1"]!.questionIds;
    let saved = recordPracticeModule("rw", 1, allRight(rw1), t0 + 1)!;
    expect(saved.modules["rw-2"]!.route).toBe("harder");
    expect(saved.modules["rw-2"]!.questionIds.some((id) => rw1.includes(id))).toBe(false);
    expect(nextStep(saved, t0 + 2)).toEqual({ kind: "module", section: "rw", stage: 2 });

    saved = recordPracticeModule("rw", 2, {}, t0 + 3)!;
    expect(nextStep(saved, t0 + 4)).toMatchObject({ kind: "break", section: "math" });
    expect(nextStep(saved, t0 + 3 + 10 * 60_000)).toEqual({ kind: "module", section: "math", stage: 1 });
    skipPracticeBreak(t0 + 5);
    expect(nextStep(currentPracticeTest()!, t0 + 6)).toEqual({ kind: "module", section: "math", stage: 1 });

    expect(getQuestionBank("math", 1, "pt-1").questions).toHaveLength(22);
    saved = recordPracticeModule("math", 1, {}, t0 + 7)!;
    expect(saved.modules["math-2"]!.route).toBe("easier");
    saved = recordPracticeModule("math", 2, {}, t0 + 8)!;
    expect(nextStep(saved, t0 + 9)).toEqual({ kind: "done" });
    expect(saved.completedAtEpochMs).toBe(t0 + 8);
    expect(currentPracticeTest()).toBeNull();
    expect(loadPracticeTests()).toHaveLength(1);
  });

  it("gives a student who has met everything the oldest questions again", () => {
    // Every Math question answered in topic practice, the first ones longest ago; the daily question and a mistake came later
    const ids = POOL_TOPICS.filter((topic) => topic.section === "math").flatMap((topic) => topic.questions.map((q) => q.id));
    const at = (i: number) => Date.UTC(2026, 0, 1) + i;
    const recent = new Set(ids.filter((_, i) => i % 2 === 0));
    const answers = Object.fromEntries(ids.map((id, i) => [id, { answer: "A", checked: true, seconds: 1, at: at(i) }]));
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(answers));
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(Object.fromEntries([...recent].map((id) => [id, { box: 1, dueOn: "2026-06-04", addedOn: "2026-06-01" }]))));
    const test = startPracticeTest(["math"], "timed");
    expect(test.modules["math-1"]!.questionIds.filter((id) => recent.has(id))).toEqual([]);
  });

  it("ignores a repeat submit of the same module", () => {
    const test = startPracticeTest(["math"], "untimed");
    const ids = test.modules["math-1"]!.questionIds;
    recordPracticeModule("math", 1, allRight(ids));
    const module2 = currentPracticeTest()!.modules["math-2"]!.questionIds;
    recordPracticeModule("math", 1, {});
    expect(currentPracticeTest()!.modules["math-2"]!.questionIds).toEqual(module2);
  });

  it("starting a new test replaces an unfinished one but keeps finished ones", () => {
    const first = startPracticeTest(["math"], "timed");
    recordPracticeModule("math", 1, {});
    recordPracticeModule("math", 2, {});
    startPracticeTest(["rw"], "timed");
    const unfinished = startPracticeTest(["rw"], "timed");
    expect(loadPracticeTests().map((t) => t.id)).toEqual([unfinished.id, first.id]);
  });
});
