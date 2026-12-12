import { describe, expect, it } from "vitest";
import { getQuestionBank } from "../src/data/questions";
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
