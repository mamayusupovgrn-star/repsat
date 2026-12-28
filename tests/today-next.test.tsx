import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { POOL_TOPICS } from "../src/data/pool";
import { recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import { saveDailyAttempt } from "../src/progress/daily";
import { toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, DAILY_REVIEWS, loadMistakes, todaysReviews } from "../src/progress/mistakes";
import { nextUp } from "../src/progress/next-test";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { saveCompletedRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";
import { validRun } from "./sync-helpers";

const DAY = 86_400_000;
const now = new Date();
const ago = (days: number) => now.getTime() - days * DAY;
const today = toIsoDay(now);
const set = (runType: "rw" | "math", moduleNumber: 1 | 2 | 3, days = 3): CompletedRunRecord => ({
  ...validRun(`${runType}${moduleNumber}-${days}`, ago(days)),
  runType,
  moduleNumber,
});
const every = [set("rw", 1), set("rw", 2), set("rw", 3), set("math", 1), set("math", 2), set("math", 3)];
const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
function finishFullTest(at: number) {
  startPracticeTest(["rw", "math"], "timed", at);
  for (const section of ["rw", "math"] as const) for (const stage of [1, 2] as const) recordPracticeModule(section, stage, {}, at);
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("the test Today offers", () => {
  it("is a set of the section practiced least", () => {
    expect(nextUp([], [], now)).toEqual({ kind: "test", section: "rw", moduleNumber: 1, build: null });
    expect(nextUp([set("rw", 1)], [], now)).toEqual({ kind: "test", section: "math", moduleNumber: 1, build: null });
  });

  it("is the other section's set when this one has none left", () => {
    // Reading and Writing is practiced least this week, but all three of its sets are done
    const runs = [set("math", 1, 1), set("math", 2, 1), set("rw", 1, 20), set("rw", 2, 20), set("rw", 3, 20)];
    expect(nextUp(runs, [], now)).toEqual({ kind: "test", section: "math", moduleNumber: 3, build: null });
  });

  it("is the full practice test once every set is done", () => {
    expect(nextUp(every, [], now)).toEqual({ kind: "full", underway: false });
  });

  it("is a new medium test in the week after a full practice test, and then a full one again", () => {
    const done = (days: number) => [{ sections: ["rw", "math"], completedAtEpochMs: ago(days), modules: {} }] as never;
    expect(nextUp(every, done(2), now)).toEqual({ kind: "test", section: "rw", moduleNumber: 1, build: "medium-module-1" });
    const more = [...every, { ...set("rw", 1, 1), runId: "b1", build: "medium-module-1" }];
    expect(nextUp(more, done(2), now)).toEqual({ kind: "test", section: "math", moduleNumber: 1, build: "medium-module-1" });
    expect(nextUp(every, done(8), now)).toEqual({ kind: "full", underway: false });
  });

  it("goes on with a full practice test that is underway", () => {
    expect(nextUp(every, [{ sections: ["rw", "math"], modules: {} }] as never, now)).toEqual({ kind: "full", underway: true });
  });
});

describe("a module left in the middle", () => {
  it("says Continue on Today, and goes on where it stopped", () => {
    saveDailyAttempt(today, { questionId: "RW-0001", answer: "A", correct: true });
    show("/run/rw?mode=timed");
    pressStart();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    cleanup();
    show("/app");
    fireEvent.click(within(screen.getByRole("region", { name: /Reading & Writing/ })).getByRole("button", { name: /^Continue/ }));
    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
  });
});

describe("Today after every set", () => {
  beforeEach(() => every.forEach(saveCompletedRun));

  it("sends the student to the full practice test", () => {
    show("/app");
    const link = screen.getByRole("link", { name: /Full practice test/ });
    expect(link).toHaveTextContent("98 questions · 2 h 14 min");
    expect(link).toHaveAttribute("href", "/practice#test");
    expect(screen.queryByRole("button", { name: /module/ })).toBeNull();
  });

  it("goes back into one that was started", () => {
    startPracticeTest(["rw", "math"], "timed");
    show("/app");
    expect(screen.getByRole("link", { name: /Full practice test/ })).toHaveAttribute("href", "/test");
    expect(screen.getByRole("region", { name: "Full practice test" })).toHaveTextContent("Go on where you stopped");
  });

  it("says Continue on one that is underway, and Start on a new one", () => {
    saveDailyAttempt(today, { questionId: "RW-0001", answer: "A", correct: true });
    localStorage.setItem("repsat:v1:mistakes", "{}");
    show("/app");
    expect(screen.getByRole("link", { name: "Start Full practice test" })).toBeInTheDocument();
    cleanup();
    startPracticeTest(["rw", "math"], "timed");
    show("/app");
    expect(screen.getByRole("link", { name: "Continue Full practice test" })).toHaveAttribute("href", "/test");
  });

  it("opens a new test in the week after it", () => {
    finishFullTest(ago(2));
    show("/app");
    fireEvent.click(screen.getByRole("button", { name: /Reading & Writing · Medium · Module 1/ }));
    pressStart();
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
  });

  it("doesn't offer an old set after a result either", () => {
    show("/review/rw1-3");
    expect(screen.queryByRole("button", { name: /^Switch to/ })).toBeNull();
  });
});

describe("reviews a day", () => {
  const ids = POOL_TOPICS[0].questions.slice(0, 13).map(({ id }) => id);

  it("are ten at most, the oldest first, and the rest wait", () => {
    addMistakes(ids.slice(3), today);
    addMistakes(ids.slice(0, 3), "2020-01-01");
    const { ids: first, done, waiting } = todaysReviews(loadMistakes(), today);
    expect(first).toHaveLength(DAILY_REVIEWS);
    expect(first.slice(0, 3)).toEqual(ids.slice(0, 3));
    expect([done, waiting]).toEqual([0, 3]);
  });

  it("mix the sections of one day, and still start with the oldest day", () => {
    const math = POOL_TOPICS.find(({ section }) => section === "math")!.questions.slice(0, 6).map(({ id }) => id);
    const rw = POOL_TOPICS.find(({ section }) => section === "rw")!.questions.slice(0, 13).map(({ id }) => id);
    // As a test leaves them: all of Reading and Writing, then Math
    addMistakes([...rw.slice(1), ...math.slice(0, 5)], "2020-01-02");
    addMistakes([rw[0], math[5]], "2020-01-01");
    const share = todaysReviews(loadMistakes(), today).ids;
    expect(share).toEqual([rw[0], math[5], rw[1], math[0], rw[2], math[1], rw[3], math[2], rw[4], math[3]]);
  });

  it("count the ones answered today, right, wrong or learned", () => {
    addMistakes(ids, "2020-01-01");
    answerMistake(ids[0], true, today);
    answerMistake(ids[1], false, today);
    for (const day of ["2020-01-02", "2020-01-09", today]) answerMistake(ids[2], true, day);
    const { ids: left, done, waiting } = todaysReviews(loadMistakes(), today);
    expect([left.length, done, waiting]).toEqual([7, 3, 3]);
  });

  it("show on Today as ten, and then as done", () => {
    addMistakes(ids, today);
    show("/app");
    const link = screen.getByRole("link", { name: /Review 10 mistakes/ });
    // Tomorrow has ten again, not all the rest
    expect(link).toHaveTextContent("10 a day is enough, the oldest first");
    expect(link).toHaveAttribute("href", "/mistakes/review?today=1");
    expect(screen.getByLabelText("10 due")).toBeInTheDocument();
    cleanup();

    for (const id of ids.slice(0, 10)) answerMistake(id, true, today);
    show("/app");
    const done = within(screen.getByRole("list", { name: "The rest of today" })).getByRole("link", { name: /10 mistakes reviewed/ });
    expect(done).toHaveTextContent("That's enough for today");
    expect(screen.getByText("Up next · 1 of 3 done")).toBeInTheDocument();
    expect(screen.queryByLabelText(/ due$/)).toBeNull();
    cleanup();

    show("/mistakes/review?today=1");
    expect(screen.getByRole("heading", { level: 1, name: "Done for today. Nice work." })).toBeInTheDocument();
    expect(screen.getByText("The rest come up in the days after, the oldest first.")).toBeInTheDocument();
  });

  it("open as ten questions", () => {
    addMistakes(ids, today);
    show("/mistakes/review?today=1");
    expect(screen.getByText(/of 10$/)).toBeInTheDocument();
  });

  it("still leave everything due on the Mistakes page, and say ten is enough", () => {
    addMistakes(ids, today);
    show("/mistakes");
    expect(screen.getByText("13 due today")).toBeInTheDocument();
    expect(screen.getByText("13 in your queue · 10 a day is enough")).toBeInTheDocument();
  });
});
