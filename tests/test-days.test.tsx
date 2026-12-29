import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { countAnswer } from "../src/pages/TopicPracticePage";
import { recordActivity } from "../src/progress/activity";
import { addDays } from "../src/progress/dates";
import { addMistakes, reviewMistake } from "../src/progress/mistakes";
import { testToAsk } from "../src/progress/test-days";
import { saveWelcome } from "../src/progress/welcome";
import { answerWord, wordsToday } from "../src/progress/words";
import { ACTIVITY_STORAGE_KEY, MISTAKES_STORAGE_KEY, PRACTICE_TESTS_STORAGE_KEY, TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveCompletedRun, saveTestDate } from "../src/storage/storage-service";
import { FULL_TOPICS } from "./full-topics";
import { knowEveryWord } from "./know-every-word";
import { validRun } from "./sync-helpers";

const SAT = "2027-03-06";
const noon = (day: string) => new Date(`${day}T12:00:00`).getTime();
const at = (day: string) => vi.setSystemTime(noon(day));
const of = (slug: string) => FULL_TOPICS.find((topic) => topic.slug === slug)!.questions;
const module = (day: string, build?: string) => saveCompletedRun({ ...validRun(`run-${day}-${build}`, noon(day)), ...(build && { build }) });
const active = (...days: string[]) => days.forEach((day) => recordActivity(day, 10));
const fullTest = (day: string) =>
  localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify([{ id: day, sections: ["rw", "math"], timingMode: "timed", startedAtEpochMs: noon(day), completedAtEpochMs: noon(day), modules: {} }]));
/** Skill practice on a day: ten questions of each skill, all missed, or all right */
function practiced(day: string, right: boolean, ...slugs: string[]) {
  const saved = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY) ?? "{}");
  for (const slug of slugs)
    for (const q of of(slug).slice(0, 10)) {
      const good = q.type === "mcq" ? q.correctAnswer : String(q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);
      const bad = q.type === "mcq" ? "ABCD".replace(q.correctAnswer, "")[0] : "98761";
      saved[q.id] = { answer: right ? good : bad, checked: true, seconds: 20, at: noon(day) };
    }
  localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(saved));
}
/** Both subjects are known, and one skill of each is weak */
const known = (day = "2027-01-05") => practiced(day, false, "boundaries", "linear-functions");
const show = (path = "/app") => {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
};
const steps = () =>
  within(screen.getByRole("region", { name: /^(Today's practice|Done for today)$/ }))
    .getAllByRole("listitem")
    .map((item) => item.textContent!.replace(/^\d/, ""));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
  localStorage.setItem(ACTIVITY_STORAGE_KEY, "{}");
  knowEveryWord();
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a module about once a week", () => {
  const days = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15"];

  it("is asked for on the sixth day of practice since the last one, and again six days later", () => {
    module("2027-01-09");
    active("2027-01-09", ...days.slice(0, 4));
    expect(testToAsk("2027-01-15")).toBeNull();
    active(days[4]);
    expect(testToAsk("2027-01-16")).toBe("module");
    // Not taken: it doesn't come back every day
    active("2027-01-16");
    expect(testToAsk("2027-01-17")).toBeNull();
    active(...[18, 19, 20, 21].map((day) => `2027-01-${day}`));
    expect(testToAsk("2027-01-22")).toBeNull();
    active("2027-01-22");
    expect(testToAsk("2027-01-23")).toBe("module");
  });

  it("starts over with any full module, also one of a full practice test, but not with a short one", () => {
    module("2027-01-09");
    active("2027-01-09", ...days);
    module("2027-01-14", "medium-short-1");
    expect(testToAsk("2027-01-16")).toBe("module");
    module("2027-01-13", "pt-1");
    expect(testToAsk("2027-01-16")).toBeNull();
  });

  it("takes the place of the skill and the mistakes on that day, and the day doesn't grow after it", () => {
    known();
    module("2027-01-09");
    active("2027-01-09", ...days);
    addMistakes(of("boundaries").slice(0, 4).map(({ id }) => id), "2027-01-14", "2027-01-15");
    at("2027-01-16");
    show();
    expect(steps()).toEqual(["Daily question1 question", "Math · Set 122 questions"]);
    module("2027-01-16", "medium-module-1");
    active("2027-01-16");
    show();
    expect(steps()).toHaveLength(2);
    expect(steps()[1]).toContain("(done)");
    at("2027-01-17");
    show();
    expect(steps()[1]).toBe("Mistakes4 questions");
  });

  it("is never a test of two hours, also with every set taken", () => {
    known();
    for (const runType of ["rw", "math"] as const)
      for (const moduleNumber of [1, 2, 3] as const) saveCompletedRun({ ...validRun(`${runType}${moduleNumber}`, noon("2027-01-09")), runType, moduleNumber });
    active("2027-01-09", ...days);
    at("2027-01-16");
    show();
    expect(steps()[1]).toMatch(/Medium · Module 1/);
  });
});

describe("the week's test of a student who asked for full practice tests", () => {
  const days = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15"];
  beforeEach(() => {
    known();
    module("2027-01-09");
    active("2027-01-09", ...days);
    saveWelcome({ want: ["tests"] });
    at("2027-01-16");
  });

  it("is a full one", () => {
    show();
    expect(steps()).toEqual(["Daily question1 question", "Full practice test98 questions"]);
  });

  it("is a module again in the week after a full one", () => {
    fullTest("2027-01-12");
    show();
    expect(steps()[1]).toBe("Math · Set 122 questions");
  });

  it("is offered as something more on the other days, in place of a module", () => {
    at("2027-01-15");
    show();
    expect(screen.getByText(/Time for more/)).toHaveTextContent("Time for more? A full practice test, 2 h 14 min");
    fullTest("2027-01-12");
    show();
    expect(screen.getByText(/Time for more/)).toHaveTextContent(/Set 1, \d+ min/);
  });
});

describe("a full practice test before the SAT", () => {
  beforeEach(() => {
    saveTestDate(SAT);
    active("2027-02-20");
  });

  it("is asked for on the weekend about a week before", () => {
    const asked = Array.from({ length: 21 }, (_, i) => addDays("2027-02-14", i)).filter((day) => testToAsk(day) === "full");
    expect(asked).toEqual(["2027-02-27", "2027-02-28"]);
    // Also around a School Day
    saveTestDate("2027-03-10");
    expect(["2027-02-27", "2027-02-28", "2027-03-06", "2027-03-07"].map(testToAsk)).toEqual([null, "full", "full", null]);
  });

  it("isn't when one was taken in the week before, or on a student's very first day", () => {
    fullTest("2027-02-20");
    expect(testToAsk("2027-02-27")).toBe("full");
    fullTest("2027-02-23");
    expect(testToAsk("2027-02-27")).toBeNull();
    localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, "[]");
    localStorage.setItem(ACTIVITY_STORAGE_KEY, "{}");
    expect(testToAsk("2027-02-27")).toBeNull();
  });

  it("is the day's work, with the mistakes left for later", () => {
    known("2027-02-20");
    addMistakes([of("boundaries")[0].id], "2027-02-20", "2027-02-21");
    at("2027-02-27");
    show();
    expect(steps()).toEqual(["Daily question1 question", "Full practice test98 questions"]);
    expect(screen.queryByText(/Time for more/)).toBeNull();
  });

  it("is offered for more on the days around that weekend, before the sets", () => {
    known("2027-02-20");
    at("2027-02-25");
    show();
    expect(screen.getByRole("link", { name: "A full practice test" })).toBeInTheDocument();
    at("2027-02-23");
    show();
    expect(screen.queryByRole("link", { name: "A full practice test" })).toBeNull();
  });
});

describe("the last days before the SAT", () => {
  beforeEach(() => {
    saveTestDate(SAT);
    known("2027-02-20");
    active("2027-02-20");
  });

  it("have few mistakes and skill questions, and no test", () => {
    addMistakes(FULL_TOPICS.slice(0, 4).flatMap(({ questions }) => questions.slice(0, 25).map(({ id }) => id)), "2027-02-20");
    for (const day of ["2027-03-03", "2027-03-04"]) {
      at(day);
      show();
      expect(steps()[1]).toBe("Mistakes10 questions");
      expect(steps()[2]).toMatch(/5 questions$/);
      expect(screen.queryByText(/Time for more/)).toBeNull();
      expect(testToAsk(day)).toBeNull();
    }
  });

  it("bring back words, but no new ones", () => {
    localStorage.removeItem("repsat:v1:words");
    at("2027-03-01");
    const [[word]] = wordsToday(new Date()).left;
    answerWord(word, false, new Date());
    at("2027-03-03");
    expect(wordsToday(new Date()).left.map(([w]) => w)).toEqual([word]);
    at("2027-03-02");
    expect(wordsToday(new Date()).left).toHaveLength(10);
    // After the SAT they go on
    at("2027-03-08");
    expect(wordsToday(new Date()).left).toHaveLength(10);
  });

  it("don't promise a question for test day", () => {
    const [q] = of("boundaries");
    at("2027-03-05");
    expect(countAnswer(q, null, false)).toBe("Added to your mistakes. It comes back after your SAT.");
    expect(reviewMistake(q.id, false, "2027-03-05")).toBe("It comes back after your SAT.");
    show("/mistakes");
    expect(screen.getByText(/^A miss comes back the next day/)).toBeInTheDocument();
  });
});
