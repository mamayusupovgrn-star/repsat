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
import { knowEveryWord } from "./know-every-word";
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
    fireEvent.click(within(screen.getByRole("region", { name: "Today's practice" })).getByRole("button", { name: /^Continue/ }));
    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
  });
});

describe("Today after every set", () => {
  beforeEach(() => every.forEach(saveCompletedRun));

  it("sends the student to the full practice test", () => {
    show("/app");
    const link = screen.getByRole("link", { name: "A full practice test" });
    expect(link.parentElement).toHaveTextContent("Time for more? A full practice test, 2 h 14 min");
    expect(link).toHaveAttribute("href", "/practice#test");
    expect(screen.queryByRole("button", { name: /module/ })).toBeNull();
  });

  it("goes back into one that was started", () => {
    startPracticeTest(["rw", "math"], "timed");
    show("/app");
    expect(screen.getByRole("link", { name: "Continue Full practice test" })).toHaveAttribute("href", "/test");
  });

  it("says Continue on one that is underway, and Start on a new one", () => {
    localStorage.clear();
    knowEveryWord();
    saveDailyAttempt(today, { questionId: "RW-0001", answer: "A", correct: true });
    show("/app");
    expect(screen.getByRole("button", { name: "Start Reading & Writing · Set 1" })).toBeInTheDocument();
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

  it("are ten at most, the oldest first among the new ones, and the rest wait", () => {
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

  it("are half new ones and half that were reviewed before, or one kind when the other runs out", () => {
    const [old, fresh] = [ids.slice(0, 7), ids.slice(7)];
    addMistakes(old, "2020-01-01");
    for (const id of old) answerMistake(id, false, "2020-01-01");
    // From before the day of a review was kept: a right answer shows that there was one
    const queue = loadMistakes();
    delete queue[old[0]].reviewedOn;
    queue[old[0]].box = 2;
    addMistakes(fresh, "2020-02-01");
    const share = todaysReviews({ ...queue, ...Object.fromEntries(fresh.map((id) => [id, loadMistakes()[id]])) }, today).ids;
    expect(share).toEqual([0, 1, 2, 3, 4].flatMap((i) => [fresh[i], old[i]]));
    expect(todaysReviews(Object.fromEntries(Object.entries(queue).filter(([id]) => old.includes(id))), today).ids).toEqual(old);
  });

  it("finish the ones nearest to learned first, next to the new ones, and mix their sections", () => {
    const entry = (box: 1 | 2 | 3, dueOn: string, reviewedOn?: string) => ({ box, dueOn, addedOn: "2020-01-01", ...(reviewedOn && { reviewedOn }) });
    const math = POOL_TOPICS.find(({ section }) => section === "math")!.questions.slice(0, 5).map(({ id }) => id);
    const rw = POOL_TOPICS.find(({ section }) => section === "rw")!.questions.slice(0, 9).map(({ id }) => id);
    const [fresh, missedAgain, once, twice] = [rw.slice(0, 5), rw.slice(5, 7), math.slice(0, 1), [rw[7], rw[8], math[1], math[2]]];
    const queue = Object.fromEntries([
      ...fresh.map((id) => [id, entry(1, "2020-03-01")]),
      ...missedAgain.map((id) => [id, entry(1, "2020-01-05", "2020-01-04")]),
      ...once.map((id) => [id, entry(2, "2020-02-01", "2020-01-29")]),
      ...twice.map((id) => [id, entry(3, "2020-02-20", "2020-02-13")]),
    ]);
    const { ids: share, waiting } = todaysReviews(queue, today);
    expect(share.filter((_, i) => i % 2 === 0)).toEqual(fresh);
    expect(share.filter((_, i) => i % 2 === 1)).toEqual([rw[7], math[1], rw[8], math[2], math[0]]);
    expect(waiting).toBe(2);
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
    const link = screen.getByRole("link", { name: /^Mistakes ?10 questions/ });
    expect(link).toHaveAttribute("href", "/mistakes/review?today=1");
    expect(screen.getByLabelText("10 due")).toBeInTheDocument();
    cleanup();

    for (const id of ids.slice(0, 10)) answerMistake(id, true, today);
    show("/app");
    expect(screen.getByRole("link", { name: /^Mistakes ?\(done\)/ })).toHaveTextContent("10 reviewed");
    expect(screen.queryByLabelText(/ due$/)).toBeNull();
    cleanup();

    show("/mistakes/review?today=1");
    expect(screen.getByRole("heading", { level: 1, name: "Done for today. Nice work." })).toBeInTheDocument();
    expect(screen.getByText("The rest come up in the days after.")).toBeInTheDocument();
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

  it("are fifteen with more than twenty due, on every page", () => {
    const many = POOL_TOPICS[0].questions.slice(0, 21).map(({ id }) => id);
    addMistakes(many.slice(0, 20), today);
    expect(todaysReviews(loadMistakes(), today)).toMatchObject({ ids: { length: 10 }, waiting: 10 });
    addMistakes(many, today);
    expect(todaysReviews(loadMistakes(), today)).toMatchObject({ ids: { length: 15 }, waiting: 6 });
    show("/mistakes");
    expect(screen.getByText("21 in your queue · 15 a day is enough")).toBeInTheDocument();
    expect(screen.getByLabelText("15 due")).toBeInTheDocument();
    cleanup();
    show("/mistakes/review?today=1");
    expect(screen.getByText(/of 15$/)).toBeInTheDocument();
  });
});
