import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { POOL_TOPICS } from "../src/data/pool";
import { addDays, toIsoDay } from "../src/progress/dates";
import { answerMistake, loadMistakes, reviewIds, setAside, todaysReviews, type MistakeEntry, type MistakeQueue } from "../src/progress/mistakes";
import { MISTAKES_STORAGE_KEY } from "../src/storage/storage-schema";

const today = toIsoDay(new Date());
const ids = POOL_TOPICS.flatMap(({ questions }) => questions.slice(0, 4).map(({ id }) => id));
const fresh = (): MistakeEntry => ({ box: 1, dueOn: addDays(today, -5), addedOn: addDays(today, -6) });
const started = (box: 1 | 2 | 3, due: number): MistakeEntry => ({ box, dueOn: addDays(today, due), addedOn: "2020-01-01", reviewedOn: addDays(today, due - 1) });
const queueOf = (...entries: MistakeEntry[]): MistakeQueue => Object.fromEntries(entries.map((entry, i) => [ids[i], entry]));
const times = (count: number, entry: () => MistakeEntry) => Array.from({ length: count }, entry);
const save = (queue: MistakeQueue) => localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(queue));
const show = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const isStarted = (queue: MistakeQueue) => (id: string) => queue[id].reviewedOn !== undefined;

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("about forty mistakes at a time", () => {
  it("bring no new one while forty are started", () => {
    // 25 are due and 15 come back later
    const queue = queueOf(...times(25, () => started(1, 0)), ...times(15, () => started(2, 2)), ...times(60, fresh));
    const { ids: share } = todaysReviews(queue, today);
    expect(share.length).toBeGreaterThanOrEqual(15);
    expect(share.every(isStarted(queue))).toBe(true);
  });

  it("bring a new one for each that is missing", () => {
    const queue = queueOf(...times(25, () => started(1, 0)), ...times(13, () => started(2, 2)), ...times(60, fresh));
    expect(todaysReviews(queue, today).ids.map(isStarted(queue)).slice(0, 6)).toEqual([false, true, false, true, true, true]);
  });

  it("fill the day with new ones when too few of the started are due", () => {
    const queue = queueOf(...times(4, () => started(1, 0)), ...times(40, () => started(2, 2)), ...times(70, fresh));
    const { ids: share } = todaysReviews(queue, today);
    expect(share.length).toBeGreaterThanOrEqual(15);
    expect(share.map(isStarted(queue)).slice(0, 5)).toEqual([true, true, true, true, false]);
  });

  it("start with the latest when more than forty were started before", () => {
    const queue = queueOf(...Array.from({ length: 80 }, (_, i) => started(1, -i)));
    const { ids: share } = todaysReviews(queue, today);
    expect(share).toEqual(ids.slice(0, share.length));
    // The nearest to learned still come first
    expect(todaysReviews({ ...queue, [ids[79]]: started(3, -79) }, today).ids[0]).toBe(ids[79]);
  });

  it("keep the day's number while they are answered", () => {
    save(queueOf(...times(25, () => started(1, 0)), ...times(13, () => started(3, 0)), ...times(60, fresh)));
    const total = todaysReviews(loadMistakes(), today).ids.length;
    for (let i = 1; i <= total; i++) {
      answerMistake(todaysReviews(loadMistakes(), today).ids[0], i % 3 !== 0, today);
      const { ids: left, done } = todaysReviews(loadMistakes(), today);
      expect([left.length, done]).toEqual([total - i, i]);
    }
    // Whoever wants more still gets some that count
    expect(reviewIds(loadMistakes(), today).length).toBeGreaterThan(0);
  });

  it("set nothing aside without a pile", () => {
    const queue = queueOf(...times(50, fresh));
    expect(setAside(queue, today).size).toBe(0);
    expect(reviewIds(queue, today)).toHaveLength(50);
  });
});

describe("the Mistakes page with a pile", () => {
  const part = (name: string) => screen.getByRole("region", { name });

  it("shows how many are active and how many are set aside", () => {
    save(queueOf(...times(25, () => started(1, 0)), ...times(15, () => started(2, 2)), ...times(60, fresh)));
    show("/mistakes");
    expect(screen.getByText("40 active")).toBeInTheDocument();
    expect(screen.getByText(/^60 set aside · \d+ is enough today$/)).toBeInTheDocument();
    expect(screen.getByText("Get a question right three times and it's learned. You work on about 40 at a time. When you learn one, a new one joins.")).toBeInTheDocument();
    expect(part("Today")).toHaveTextContent(/^TodaySee all 25/);
    expect(part("Coming back")).toHaveTextContent(/^Coming backSee all 15/);
    expect(part("Set aside")).toHaveTextContent(/^Set asideSee all 60/);
    const counts = screen.getAllByRole("link", { name: /^Review (R&W|Math) \(/ }).map((link) => Number(/\((\d+)\)/.exec(link.textContent!)![1]));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(25);
  });

  it("opens the same ones its buttons count", () => {
    save(queueOf(...times(25, () => started(1, 0)), ...times(15, () => started(2, 2)), ...times(60, fresh)));
    show("/mistakes");
    const count = /\((\d+)\)/.exec(screen.getByRole("link", { name: /^Review Math \(/ }).textContent!)![1];
    cleanup();
    show("/mistakes/review?section=math");
    expect(screen.getByText(new RegExp(`of ${count}$`))).toBeInTheDocument();
  });

  it("gives the day of a mistake only to the ones that come back", () => {
    // Missed today: due tomorrow, but it has to wait for a place
    save(queueOf(...times(25, () => started(1, 0)), ...times(15, () => started(2, 2)), ...times(60, fresh), { box: 1, dueOn: addDays(today, 1), addedOn: today }));
    show("/mistakes");
    expect(part("Set aside")).toHaveTextContent(/See all 61/);
    expect(within(part("Set aside")).queryAllByText(/./, { selector: ".m-day" })).toHaveLength(0);
    expect(within(part("Coming back")).getAllByText(/./, { selector: ".m-day" }).length).toBeGreaterThan(0);
  });
});
