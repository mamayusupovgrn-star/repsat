import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { buildPracticePlan } from "../src/components/home/TestDateCard";
import { getBankInfo } from "../src/data/questions";
import { loadActivity } from "../src/progress/activity";
import { mondayOf } from "../src/progress/dates";
import { addMistakes, loadMistakes } from "../src/progress/mistakes";
import { recordRunPractice } from "../src/progress/record";
import { testsThisWeek } from "../src/progress/today";
import { saveTopicAnswers } from "../src/progress/topic-answers";
import type { RunSubmissionResult } from "../src/engine/scoring-engine";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { loadActiveRun, loadRunHistory, saveCompletedRun, saveTestDate } from "../src/storage/storage-service";
import { FULL_TOPICS } from "./full-topics";
import { pressStart } from "./press-start";
import { validRun } from "./sync-helpers";

const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
/** The clock jumps, as it does for a page left open; `wake` is what the browser says when it is looked at again */
const jumpTo = (...date: [number, number, number, number, number]) => act(() => vi.setSystemTime(new Date(...date)));
const wake = () => act(() => void document.dispatchEvent(new Event("visibilitychange")));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  // A Tuesday evening
  vi.setSystemTime(new Date(2027, 0, 12, 22));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a page left open overnight", () => {
  it("Today shows the new day when it is looked at again", () => {
    show("/app");
    expect(screen.getByText("Tuesday, January 12")).toBeInTheDocument();
    jumpTo(2027, 0, 13, 8, 0);
    wake();
    expect(screen.getByText("Wednesday, January 13")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Good morning");
  });

  it("Today turns by itself while it stays on the screen", () => {
    show("/app");
    act(() => vi.advanceTimersByTime(2 * 3_600_000 + 60_000));
    expect(screen.getByText("Wednesday, January 13")).toBeInTheDocument();
  });

  it("Mistakes and the number in the bar show what is due on the new day", () => {
    addMistakes([getBankInfo("rw").questions[0].id], "2027-01-12", "2027-01-13");
    show("/mistakes");
    expect(screen.getByText("0 due today")).toBeInTheDocument();
    jumpTo(2027, 0, 13, 8, 0);
    wake();
    expect(screen.getByText("1 due today")).toBeInTheDocument();
    expect(screen.getByLabelText("1 due")).toBeInTheDocument();
  });

  it("a question being answered stays as it is", () => {
    show("/run/rw?mode=untimed");
    pressStart();
    fireEvent.click(screen.getAllByRole("radio")[1]);
    press("Next");
    jumpTo(2027, 0, 13, 0, 5);
    wake();
    expect(screen.getByRole("main", { name: "Question 2 of 27" })).toBeInTheDocument();
    press("Back");
    expect(screen.getAllByRole("radio")[1]).toBeChecked();
  });
});

describe("this week", () => {
  const at = (day: number, hour = 12) => new Date(2027, 0, day, hour).getTime();

  it("starts on Monday, like the streak card", () => {
    expect(["2027-01-11", "2027-01-14", "2027-01-17"].map(mondayOf)).toEqual(["2027-01-11", "2027-01-11", "2027-01-11"]);
    const runs = [{ completedAtEpochMs: at(10, 23) }, { completedAtEpochMs: at(9) }, { completedAtEpochMs: at(8) }];
    expect(buildPracticePlan(60, runs, new Date(2027, 0, 10, 23, 30)).runsThisWeek).toBe(3);
    expect(buildPracticePlan(60, runs, new Date(2027, 0, 11, 8)).runsThisWeek).toBe(0);
    // And holds what was done on Monday until Sunday night
    expect(buildPracticePlan(60, [{ completedAtEpochMs: at(11, 0) }], new Date(2027, 0, 17, 23)).runsThisWeek).toBe(1);
  });

  it("is the same week for the section practiced least", () => {
    const run = (runType: "rw" | "math", day: number) => ({ runType, completedAtEpochMs: at(day), correctCount: 1 }) as CompletedRunRecord;
    expect(testsThisWeek([run("rw", 10), run("math", 11)], new Date(2027, 0, 12, 9))).toEqual({ rw: 0, math: 1 });
  });

  it("counts full modules, not ten-question tests", () => {
    const run = (build?: string) => ({ completedAtEpochMs: at(12), build });
    const plan = (...builds: (string | undefined)[]) => buildPracticePlan(60, builds.map(run), new Date(2027, 0, 12, 20)).runsThisWeek;
    expect(plan("easy-short-1", "hard-short-2", "medium-short-3")).toBe(0);
    expect(plan(undefined, "hard-module-1", "pt-1", "pt-2")).toBe(4);
  });

  it("says modules on Today", () => {
    saveTestDate("2027-03-06");
    saveCompletedRun({ ...validRun("short", at(12)), build: "easy-short-1" });
    saveCompletedRun(validRun("set", at(12)));
    show("/app");
    expect(screen.getByText("1 of 3 modules")).toBeInTheDocument();
    expect(screen.getByText("At 3 full modules a week, about 23 more fit before test day.")).toBeInTheDocument();
  });
});

describe("a test that goes past midnight", () => {
  const answer = (count: number) => {
    for (let i = 0; i < count; i++) {
      fireEvent.click(screen.getAllByRole("radio")[0]);
      press("Next");
    }
  };

  it("counts each answer for the day it was given", () => {
    jumpTo(2027, 0, 12, 23, 45);
    show("/run/rw?mode=timed");
    pressStart();
    answer(3);
    jumpTo(2027, 0, 13, 0, 5);
    answer(2);
    // Changing an answer after midnight doesn't move it
    press(/^Question 6 of 27/);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Question 1\b/ }));
    fireEvent.click(screen.getAllByRole("radio")[2]);
    act(() => vi.advanceTimersByTime(13 * 60_000));
    expect(loadRunHistory().runs).toHaveLength(1);
    // The 22 left blank belong to the day it was handed in
    expect(loadActivity()).toEqual({ "2027-01-12": 3, "2027-01-13": 24 });
    // Its misses still wait for the day after it ended
    expect(new Set(Object.values(loadMistakes()).map(({ dueOn }) => dueOn))).toEqual(new Set(["2027-01-14"]));
  });

  it("remembers the day of an answer when it is left and picked up again", () => {
    show("/run/rw?mode=untimed");
    pressStart();
    answer(1);
    cleanup();
    expect(Object.values(loadActiveRun().run!.attempts)[0].answeredOn).toBe("2027-01-12");
  });

  it("counts for the day it ended when the days of the answers aren't known", () => {
    const result = { totalQuestions: 2, correctCount: 2, questionResults: [{ questionId: "Q1", outcome: "correct" }, { questionId: "Q2", outcome: "correct" }] } as unknown as RunSubmissionResult;
    recordRunPractice(result, new Date(2027, 0, 13, 0, 10), new Date(2027, 0, 12, 23, 45));
    expect(loadActivity()).toEqual({ "2027-01-13": 2 });
  });
});

describe("Focus next", () => {
  const card = () => screen.getByRole("region", { name: "Focus next" });
  /** `right` of five questions of a topic */
  const answers = (domain: string, right: number) =>
    Object.fromEntries(
      FULL_TOPICS.find((topic) => topic.domain === domain)!
        .questions.filter((q) => q.type === "mcq")
        .slice(0, 5)
        .map((q, i) => [q.id, { answer: i < right ? q.correctAnswer : "ABCD".replace(q.correctAnswer as string, "")[0], checked: true, seconds: 20 }]),
    );

  it("leaves strong topics out", () => {
    saveTopicAnswers({ ...answers("Algebra", 3), ...answers("Craft and Structure", 4) });
    show("/app");
    expect(within(card()).getAllByRole("listitem")).toHaveLength(1);
    expect(card()).toHaveTextContent("Algebra");
    expect(card()).not.toHaveTextContent("Strong");
  });

  it("says so when no topic is weak", () => {
    saveTopicAnswers({ ...answers("Algebra", 5), ...answers("Craft and Structure", 4) });
    show("/app");
    expect(within(card()).queryByRole("listitem")).toBeNull();
    expect(card()).toHaveTextContent("No weak spots right now. Topics under 80% show up here.");
    expect(within(card()).getByRole("link", { name: "All topics" })).toHaveAttribute("href", "/progress");
  });
});
