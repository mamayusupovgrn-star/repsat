import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getBankInfo } from "../src/data/questions";
import { currentPracticeTest, startPracticeTest } from "../src/practice-test/store";
import { backfillActivity, loadActivity } from "../src/progress/activity";
import { loadMistakes } from "../src/progress/mistakes";
import { nextSet } from "../src/progress/next-test";
import { runScore } from "../src/progress/score-history";
import { listTests, testResult } from "../src/progress/test-list";
import { buildDomainStats, buildPracticeStats } from "../src/progress/stats";
import { testsThisWeek } from "../src/progress/today";
import { loadActiveRun, loadRunHistory } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

const MINUTE = 60_000;
const questions = getBankInfo("rw").questions;
const right = (i: number) => "ABCD".indexOf((questions[i] as { correctAnswer: string }).correctAnswer);
const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const later = (minutes: number) => act(() => vi.setSystemTime(Date.now() + minutes * MINUTE));

/** Question 1 right, question 2 wrong, and the student is on question 3 */
function answerTwo() {
  fireEvent.click(screen.getAllByRole("radio")[right(0)]);
  press("Next");
  fireEvent.click(screen.getAllByRole("radio")[(right(1) + 1) % 4]);
  press("Next");
}

function leave() {
  press("Exit Test");
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Exit to/ }));
  cleanup();
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 9, 21));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a timed test left while its clock ran out", () => {
  beforeEach(() => {
    show("/run/rw?mode=timed");
    pressStart();
    answerTwo();
    leave();
    later(19 * 60);
  });

  it("says on Today that it won't get a score", () => {
    show("/app");
    const strip = screen.getByRole("region", { name: "Time ran out on this test." });
    expect(strip).toHaveTextContent("2 of 27 answered, so it won't get a score");
    expect(within(strip).getByRole("button", { name: "See your answers" })).toBeInTheDocument();
    expect(within(strip).getByRole("button", { name: "Discard" })).toBeInTheDocument();
  });

  it("shows what was answered, without a score", () => {
    show("/run/rw?mode=timed");
    expect(screen.getByRole("alert")).toHaveTextContent("Time ran out while you were away, so this test has no score.");
    expect(screen.getByText("2 of 27 answered")).toBeInTheDocument();
    expect(screen.getByText("1 of the 2 you answered")).toBeInTheDocument();
    expect(screen.queryByText(/Estimated SAT/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Review \d+ mistakes?/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Share result" })).toBeNull();
    expect(screen.getByRole("button", { name: "Take this set again" })).toBeInTheDocument();
    expect(loadActiveRun().run).toBeNull();

    const { runId } = loadRunHistory().runs[0];
    cleanup();
    show(`/review/${runId}`);
    expect(screen.getByText("2 of 27 answered")).toBeInTheDocument();
    expect(screen.queryByText(/Estimated SAT/)).toBeNull();
  });

  it("only counts what was answered, on the day it was answered", () => {
    show("/run/rw?mode=timed");
    const { runs } = loadRunHistory();
    expect(runs).toHaveLength(1);
    expect(runScore(runs[0])).toBeNull();
    expect(testResult(listTests(runs, [])[0])).toBe("Not finished");
    expect(Object.keys(loadMistakes())).toEqual([questions[1].id]);
    expect(loadActivity()).toEqual({ "2027-01-09": 2 });
    expect(buildDomainStats(runs, {}).reduce((sum, stat) => sum + stat.attempted, 0)).toBe(2);
    expect(buildPracticeStats(runs).runs).toBe(0);
    expect(nextSet(runs, "rw")).toBe(1);
    expect(testsThisWeek(runs, new Date())).toEqual({ rw: 0, math: 0 });
  });

  it("is listed as not finished", () => {
    show("/run/rw?mode=timed");
    cleanup();
    show("/progress");
    expect(screen.getByRole("region", { name: "Tests" })).toHaveTextContent("Not finished · 2 of 27 answered");
    expect(screen.queryByText("Estimated SAT Reading and Writing score")).toBeNull();
  });
});

describe("a timed test that still gets its score", () => {
  it("when the student is there as the time runs out", () => {
    show("/run/rw?mode=timed");
    pressStart();
    answerTwo();
    act(() => vi.advanceTimersByTime(33 * MINUTE));
    expect(screen.getByRole("alert")).toHaveTextContent("Time expired");
    expect(runScore(loadRunHistory().runs[0])).not.toBeNull();
    expect(Object.keys(loadMistakes())).toHaveLength(26);
  });

  it("when every question was answered before leaving", () => {
    show("/run/rw?mode=timed");
    pressStart();
    questions.forEach((_, i) => {
      fireEvent.click(screen.getAllByRole("radio")[right(i)]);
      if (i < questions.length - 1) press("Next");
    });
    leave();
    later(600);
    show("/app");
    expect(screen.getByRole("region", { name: "Time ran out on this test." })).toHaveTextContent("Every question was answered");
    press("See your results");
    expect(runScore(loadRunHistory().runs[0])?.score).toBe(800);
  });
});

it("counts only the answers when the streak is rebuilt from saved tests", () => {
  show("/run/rw?mode=timed");
  pressStart();
  answerTwo();
  leave();
  later(600);
  show("/run/rw?mode=timed");
  localStorage.removeItem("repsat:v1:activity");
  backfillActivity(loadRunHistory().runs);
  expect(Object.values(loadActivity())).toEqual([2]);
});

it("doesn't count right answers in a test with none", () => {
  show("/run/rw?mode=timed");
  pressStart();
  leave();
  later(600);
  show("/run/rw?mode=timed");
  expect(screen.getByText("0 of 27 answered")).toBeInTheDocument();
  expect(screen.queryByText(/you answered$/)).toBeNull();
  expect(loadMistakes()).toEqual({});
});

it("gives no score when the computer slept past the end", () => {
  show("/run/rw?mode=timed");
  pressStart();
  answerTwo();
  later(600);
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByRole("alert")).toHaveTextContent("Time ran out while you were away");
});

it("gives no score when the student left early and came back just after the end", () => {
  show("/run/rw?mode=timed");
  pressStart();
  answerTwo();
  leave();
  later(33);
  show("/run/rw?mode=timed");
  expect(screen.getByRole("alert")).toHaveTextContent("Time ran out while you were away");
});

it("starts a full test's module again instead of handing in what was never seen", () => {
  startPracticeTest(["rw", "math"], "timed");
  show("/test");
  press("Start Module 1");
  fireEvent.click(screen.getAllByRole("radio")[0]);
  press("Next");
  leave();
  later(600);

  show("/run/rw?mode=timed&build=pt-1");
  expect(screen.getByRole("heading", { level: 1, name: "Ready to start?" })).toBeInTheDocument();
  expect(screen.getByText(/Time ran out while you were away, so this module wasn't counted/)).toBeInTheDocument();
  expect(screen.getByText("32 minutes")).toBeInTheDocument();
  expect(loadRunHistory().runs).toEqual([]);
  expect(loadMistakes()).toEqual({});
  expect(currentPracticeTest()?.modules["rw-1"]?.answers).toBeUndefined();

  press("Start Module 1");
  expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
  expect(screen.getAllByRole("radio").every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);
});

it("warns about it before a timed test is left", () => {
  show("/run/rw?mode=timed");
  pressStart();
  press("Exit Test");
  expect(screen.getByRole("dialog")).toHaveTextContent(
    "The clock keeps running while you're away. If it runs out before you come back, this test won't get a score.",
  );
});
