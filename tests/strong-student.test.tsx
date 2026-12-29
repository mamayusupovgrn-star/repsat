import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { skillOf } from "../src/data/pool";
import type { Question } from "../src/data/schemas/question-schema";
import { recordActivity } from "../src/progress/activity";
import { dailyQuestion } from "../src/progress/daily-question";
import { saveDailyAttempt } from "../src/progress/daily";
import { todaysMix } from "../src/progress/day-plan";
import { loadMistakes } from "../src/progress/mistakes";
import { loadTopicAnswers } from "../src/progress/topic-answers";
import { ACTIVITY_STORAGE_KEY, MISTAKES_STORAGE_KEY, TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveCompletedRun, saveTestDate } from "../src/storage/storage-service";
import { FULL_TOPICS } from "./full-topics";
import { knowEveryWord } from "./know-every-word";
import { validRun } from "./sync-helpers";

const noon = (day: number) => new Date(2027, 0, day, 12).getTime();
const TODAY = "2027-01-14";
const right = (q: Question) => (q.type === "mcq" ? q.correctAnswer : String(q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]));
const wrong = (q: Question) => (q.type === "mcq" ? "ABCD".replace(q.correctAnswer, "")[0] : "98761");
const ALL = FULL_TOPICS.flatMap(({ questions }) => questions);
const full = (id: string) => ALL.find((q) => q.id === id)!;
/** Ten questions of a skill, all right or all wrong */
function practiced(slug: string, day: number, good = true) {
  const saved = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY) ?? "{}");
  FULL_TOPICS.find((topic) => topic.slug === slug)!.questions.slice(0, 10).forEach((q, i) => (saved[q.id] = { answer: good ? right(q) : wrong(q), checked: true, seconds: 20, at: noon(day) + i }));
  localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
}
const show = (path = "/app") => {
  cleanup();
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
};
const steps = () =>
  within(screen.getByRole("region", { name: /^(Today's practice|Done for today)$/ })).getAllByRole("listitem").map((item) => item.textContent!.replace(/^\d/, ""));
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const answer = (q: Question, good = true) =>
  q.type === "mcq"
    ? fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(good ? q.correctAnswer : wrong(q))])
    : fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: good ? right(q) : wrong(q) } });
const mixIds = () => todaysMix(new Date())!.questions.map(({ id }) => id);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
  localStorage.setItem(ACTIVITY_STORAGE_KEY, "{}");
  knowEveryWord();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(noon(14));
  // Both sections are known and nothing is weak; Math was last
  practiced("words-in-context", 12);
  practiced("linear-functions", 13);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a day without a weak skill", () => {
  it("asks for ten hard questions of many skills, not for a test", () => {
    show();
    expect(steps()).toEqual(["Daily question1 question", "Hard Reading and Writing10 questions"]);
    expect(screen.getByText(/Time for more/)).toHaveTextContent("Reading & Writing · Set 1");
    const { section, questions } = todaysMix(new Date())!;
    expect(section).toBe("rw");
    expect(questions).toHaveLength(10);
    expect(questions.every(({ difficulty, id }) => difficulty === "hard" && !loadTopicAnswers()[id])).toBe(true);
    expect(new Set(questions.map(({ id }) => skillOf(id))).size).toBe(10);
    expect(questions.map(({ id }) => id)).not.toContain(dailyQuestion(TODAY).id);
  });

  it("keeps the same ten all day, also with misses, and counts them", () => {
    const ids = mixIds();
    show("/practice/random/rw?today=1");
    ids.slice(0, 3).forEach((id, i) => {
      expect(screen.getByRole("button", { name: `Question ${i + 1} of 10` })).toBeInTheDocument();
      answer(full(id), i > 0);
      press("Check");
      press("Next");
    });
    expect(Object.keys(loadMistakes())).toEqual([ids[0]]);
    expect(mixIds()).toEqual(ids);
    show();
    expect(steps()[1]).toBe("Hard Reading and Writing3 of 10");
    saveDailyAttempt(TODAY, { questionId: dailyQuestion(TODAY).id, answer: null, correct: false });
    expect(mixIds()).toEqual(ids);
    show("/practice/random/rw?today=1");
    ids.slice(3).forEach((id) => {
      answer(full(id));
      press("Check");
      press(/^(Next|See results)$/);
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("9 of 10 right");
    press("Back to Today");
    expect(steps()[1]).toBe("Hard Reading and Writing (done)10 done");
  });

  it("goes to the other section the next day, with new questions", () => {
    const saved = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY)!);
    const ids = mixIds();
    ids.forEach((id) => (saved[id] = { answer: right(full(id)), checked: true, seconds: 20, at: noon(14) }));
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
    vi.setSystemTime(noon(15));
    show();
    expect(steps()[1]).toBe("Hard Math10 questions");
    // Yesterday's address, from the history, leads to random questions
    show("/practice/random/rw?today=1");
    expect(screen.queryByRole("button", { name: /of 10$/ })).toBeNull();
    // Skills that were asked about least come first
    const skills = todaysMix(new Date())!.questions.map(({ id }) => skillOf(id));
    expect(new Set(skills).size).toBe(10);
    expect(skills).not.toContain("linear-functions");
  });

  it("gives way to a skill the student chose, a weak skill, and the week's module", () => {
    practiced("transitions", 14);
    show();
    expect(steps()[1]).toBe("Transitions (done)10 done");
    localStorage.removeItem(TOPIC_ANSWERS_STORAGE_KEY);
    practiced("words-in-context", 12);
    practiced("linear-functions", 13);
    practiced("inferences", 11, false);
    show();
    expect(steps()[1]).toMatch(/^(Inferences|Words in Context|\D+)10 questions$/);
    expect(steps()[1]).not.toMatch(/^Hard/);
    localStorage.removeItem(TOPIC_ANSWERS_STORAGE_KEY);
    practiced("words-in-context", 12);
    practiced("linear-functions", 13);
    saveCompletedRun(validRun("last", noon(8)));
    [9, 10, 11, 12, 13].forEach((day) => recordActivity(`2027-01-${String(day).padStart(2, "0")}`, 10));
    show();
    expect(steps()[1]).toMatch(/Math · Set 1/);
  });

  it("asks for nothing hard in the last days before the SAT", () => {
    saveTestDate("2027-01-16");
    show();
    expect(steps()).toEqual(["Daily question1 question"]);
  });

  it("asks for a test once the hard questions run out", () => {
    localStorage.setItem(
      TOPIC_ANSWERS_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(ALL.filter(({ difficulty }) => difficulty === "hard").map((q) => [q.id, { answer: right(q), checked: true, seconds: 5, at: noon(10) }]))),
    );
    expect(todaysMix(new Date())).toBeUndefined();
    show();
    expect(steps()[1]).toMatch(/Set 1/);
  });
});
