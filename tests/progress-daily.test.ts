import { describe, expect, it } from "vitest";
import { POOL_TOPICS } from "../src/data/pool";
import { getAllSectionQuestions, getQuestionBank } from "../src/data/questions";
import { loadDailyAttempts, pickDailyQuestion, saveDailyAttempt } from "../src/progress/daily";
import { addDays } from "../src/progress/dates";

describe("pickDailyQuestion", () => {
  it("is stable for a date", () => {
    expect(pickDailyQuestion("2027-01-05").id).toBe(pickDailyQuestion("2027-01-05").id);
  });

  it("alternates sections and never uses the intro bank", () => {
    const introIds = new Set(getQuestionBank("intro").questions.map((q) => q.id));
    let day = "2027-01-01";
    let previous = pickDailyQuestion(day);
    for (let i = 0; i < 40; i += 1) {
      day = addDays(day, 1);
      const next = pickDailyQuestion(day);
      expect(next.section).not.toBe(previous.section);
      expect(introIds.has(next.id)).toBe(false);
      previous = next;
    }
  });
});

describe("the daily question's source", () => {
  const year = Array.from({ length: 365 }, (_, i) => pickDailyQuestion(addDays("2026-12-26", i)));

  it("never gives away a question of a full module", () => {
    const inModules = new Set([...getAllSectionQuestions("rw"), ...getAllSectionQuestions("math")].map((q) => q.id));
    expect(year.filter((q) => inModules.has(q.id))).toEqual([]);
  });

  it("goes through every skill and level without repeating in a year", () => {
    expect(new Set(year.map((q) => q.id)).size).toBe(365);
    expect(new Set(year.map((q) => POOL_TOPICS.find((t) => t.questions.includes(q)))).size).toBe(POOL_TOPICS.length);
    for (const level of ["easy", "medium", "hard"]) {
      expect(year.filter((q) => q.difficulty === level).length).toBeGreaterThan(60);
    }
  });
});

describe("daily attempts", () => {
  it("saves and loads an attempt", () => {
    saveDailyAttempt("2027-01-05", { questionId: "M1", answer: "B", correct: false });
    expect(loadDailyAttempts()["2027-01-05"]).toEqual({ questionId: "M1", answer: "B", correct: false });
  });

  it("treats bad JSON as empty", () => {
    localStorage.setItem("repsat:v1:daily", "{bad");
    expect(loadDailyAttempts()).toEqual({});
  });
});
