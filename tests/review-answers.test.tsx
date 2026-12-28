import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, configure, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import type { Question } from "../src/data/schemas/question-schema";
import { loadActivity } from "../src/progress/activity";
import { saveDailyAttempt } from "../src/progress/daily";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, loadMistakes, reviewMistake } from "../src/progress/mistakes";
import { settleReviewAnswers } from "../src/progress/settle";
import { saveTopicAnswers } from "../src/progress/topic-answers";
import { countAnswer } from "../src/pages/TopicPracticePage";
import { routes } from "../src/routes";
import { MISTAKES_STORAGE_KEY } from "../src/storage/storage-schema";
import { toStored, toSynced } from "../src/sync/keys";
import { reconcile } from "../src/sync/merge";
import { knowEveryWord } from "./know-every-word";
import { FULL_TOPICS } from "./full-topics";

// The first page also loads the app, which can take over a second here
configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });

const [first, second, third] = FULL_TOPICS.find((t) => t.slug === "boundaries")!.questions;
const today = toIsoDay(new Date());
const REVIEW = "/mistakes/review";

/** The app with its real page loading, as the browser runs it. A second call is a reload. */
async function open(...urls: string[]) {
  cleanup();
  const router = createMemoryRouter(routes, { initialEntries: urls });
  render(<RouterProvider router={router} />);
  await screen.findAllByRole("heading");
  return router;
}
const letter = (question: Question) => "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
const choose = (question: Question, right: boolean) => fireEvent.click(screen.getAllByRole("radio")[right ? letter(question) : (letter(question) + 1) % 4]);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const step = (question: Question) => loadMistakes()[question.id].box;

/** Two of three mistakes answered with Next alone: right, wrong */
async function twoWithoutCheck() {
  addMistakes([first.id, second.id, third.id], today);
  const router = await open("/mistakes", REVIEW);
  choose(first, true);
  press("Next");
  choose(second, false);
  return router;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("review answers given without Check", () => {
  it("count when the browser's Back button is used, before the list is drawn", async () => {
    const router = await twoWithoutCheck();
    await act(() => router.navigate(-1));

    expect(await screen.findByText("1 due today")).toBeInTheDocument();
    expect([step(first), step(second), step(third)]).toEqual([2, 1, 1]);
    expect(loadMistakes()[second.id].dueOn).toBe(addDays(today, 1));
    await act(() => router.navigate("/app"));
    expect(loadActivity()).toEqual({ [today]: 2 });
    expect(step(first)).toBe(2);
  });

  it("are still there after a reload, and can still be changed", async () => {
    await twoWithoutCheck();
    await open(REVIEW);
    expect(step(first)).toBe(1);
    expect(screen.getByRole("heading", { level: 2, name: "Question 3" })).toBeInTheDocument();
    press("Back");
    expect(screen.getAllByRole("radio")[(letter(second) + 1) % 4]).toBeChecked();
    choose(second, true);

    await open("/app");
    expect([step(first), step(second), step(third)]).toEqual([2, 2, 1]);
    expect(loadActivity()).toEqual({ [today]: 2 });
  });

  it("count for the day they were given when the page was closed", async () => {
    const yesterday = addDays(today, -1);
    localStorage.setItem(
      MISTAKES_STORAGE_KEY,
      JSON.stringify({ [first.id]: { box: 1, dueOn: yesterday, addedOn: yesterday, given: { answer: "ABCD"[letter(first)], on: yesterday } } }),
    );
    await open("/app");
    expect(loadMistakes()[first.id]).toEqual({ box: 2, dueOn: addDays(yesterday, 3), addedOn: yesterday, reviewedOn: yesterday });
    expect(loadActivity()).toEqual({ [yesterday]: 1 });
  });

  it("count when the missed questions of a skill are left", async () => {
    saveTopicAnswers({ [first.id]: { answer: "ABCD"[(letter(first) + 1) % 4], checked: true, seconds: 5 } });
    const router = await open("/practice/topic/boundaries?view=fix");
    choose(first, true);
    await act(() => router.navigate("/mistakes"));
    expect(step(first)).toBe(2);
  });

  it("count on the skill's results after Exit, also for questions removed from the mistakes", async () => {
    const missed = (question: Question) => ({ answer: "ABCD"[(letter(question) + 1) % 4], checked: true, seconds: 5 });
    saveTopicAnswers({ [first.id]: missed(first), [second.id]: missed(second) });
    await open("/practice/topic/boundaries?view=fix");
    choose(first, true);
    press("Next");
    press("Exit practice");
    expect(await screen.findByRole("button", { name: "Question 1, Fixed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fix 1 missed" })).toBeInTheDocument();
  });

  it("are not counted again when another tab has counted them", async () => {
    await twoWithoutCheck();
    settleReviewAnswers();
    choose(second, true);
    press("Check");
    expect(screen.getByText("Already counted in another tab.")).toBeInTheDocument();
    press("Exit practice");
    await screen.findByRole("heading", { level: 1, name: "Mistakes" });
    expect([step(first), step(second)]).toEqual([2, 1]);
    expect(loadActivity()).toEqual({ [today]: 2 });
  });

  it("are kept on this device when two devices meet", () => {
    const entry = { box: 1, dueOn: today, addedOn: today };
    const given = { answer: "B", on: today };
    const local = JSON.stringify({ x: { ...entry, given } });
    const key = MISTAKES_STORAGE_KEY;
    const merged = reconcile({ local: { [key]: toSynced(key, local)! }, remote: { [key]: JSON.stringify({ x: { ...entry, box: 2 } }) }, base: {}, forced: [] });
    expect(JSON.parse(toStored(key, merged[key]!, local)!).x.given).toEqual(given);
  });
});

describe("a question opened from the mistakes list", () => {
  it("counts as its review when it is due", async () => {
    addMistakes([first.id], today);
    await open("/mistakes");
    fireEvent.click(screen.getByRole("link", { name: /^Review this question/ }));
    await screen.findByText("Mistakes review");
    choose(first, true);
    press("Check");
    expect(screen.getByText("Right 1 of 3 times. Next review in 3 days.")).toBeInTheDocument();
    expect(step(first)).toBe(2);
  });

  it("is practice only before its day", async () => {
    addMistakes([first.id], today, addDays(today, 1));
    await open("/mistakes");
    fireEvent.click(screen.getByRole("link", { name: /^Practice this question/ }));
    await screen.findByText("Mistakes practice");
    choose(first, true);
    press("Check");
    expect(screen.getByText("Practice only. Its review schedule stays the same.")).toBeInTheDocument();
    expect(step(first)).toBe(1);
  });
});

describe("what a review says", () => {
  it("counts right answers as the list does", () => {
    addMistakes([first.id], today);
    expect(reviewMistake(first.id, false, today)).toBe("It returns tomorrow.");
    expect(reviewMistake(first.id, true, today)).toBe("Right 1 of 3 times. Next review in 3 days.");
    expect(reviewMistake(first.id, true, today)).toBe("Right 2 of 3 times. Next review in 7 days.");
    expect(reviewMistake(first.id, false, today)).toBe("Back to 0 of 3. It returns tomorrow.");
  });

  it("promises no day while a big pile waits", () => {
    const pile = FULL_TOPICS.find((t) => t.slug === "transitions")!.questions.slice(0, 70).map(({ id }) => id);
    addMistakes([first.id, ...pile], today);
    expect(reviewMistake(first.id, true, today)).toBe("Right 1 of 3 times. Next review in about 3 days.");
    expect(reviewMistake(first.id, false, today)).toBe("Back to 0 of 3. It comes back in a few days.");
    expect(countAnswer(second, "A", false)).toBe("Added to your mistakes. It comes back later.");
  });
});

describe("a review started from Today", () => {
  const TODAY = `${REVIEW}?today=1`;

  it("ends on Today, after its results and after Exit", async () => {
    // The other parts are done, so nothing comes after the review
    knowEveryWord();
    saveDailyAttempt(today, { questionId: first.id, answer: "A", correct: true });
    addMistakes([first.id, second.id], today);
    const router = await open("/app", TODAY);
    choose(first, true);
    press("Next");
    choose(second, true);
    press("Finish review");
    press("Back to Today");
    await screen.findByRole("region", { name: "Today's practice" });
    expect(router.state.location.pathname).toBe("/app");

    addMistakes([third.id], today);
    await act(() => router.navigate(TODAY));
    press("Exit practice");
    await screen.findByRole("region", { name: "Today's practice" });
    expect(router.state.location.pathname).toBe("/app");
  });

  it("leads back to Today when nothing is left", async () => {
    await open(TODAY);
    expect(screen.getByRole("link", { name: "Back to Today" })).toHaveAttribute("href", "/app");
    await open(REVIEW);
    expect(screen.getByRole("link", { name: "Back to Mistakes" })).toHaveAttribute("href", "/mistakes");
  });
});

describe("the Mistakes page once everything is learned", () => {
  it("says so instead of nothing yet", async () => {
    addMistakes([first.id], today);
    for (let i = 0; i < 3; i++) answerMistake(first.id, true, today);
    await open("/mistakes");
    expect(screen.getByText("All caught up")).toBeInTheDocument();
    expect(screen.getByText("New misses in tests, topic practice or the daily question come back here.")).toBeInTheDocument();
    expect(screen.queryByText("Nothing to review yet")).not.toBeInTheDocument();
  });
});

describe("Fix missed after a review", () => {
  it("opens the missed questions for another try that is practice only", async () => {
    addMistakes([first.id, second.id, third.id], today);
    await open(REVIEW);
    for (const [question, right] of [[first, true], [second, false], [third, false]] as const) {
      choose(question, right);
      press(question === third ? "Finish review" : "Next");
    }
    const after = loadMistakes();
    press("Fix 2 missed");

    expect(screen.getByRole("button", { name: "Question 1 of 2" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").every((radio) => radio.getAttribute("aria-checked") === "false")).toBe(true);
    choose(second, true);
    press("Check");
    expect(screen.getByText("Practice only. Its review schedule stays the same.")).toBeInTheDocument();
    press("Next");
    choose(third, false);
    press("Finish practice");
    // As often as it takes
    press("Fix 1 missed");
    choose(third, true);
    press("Check");
    press("Finish practice");
    await screen.findByRole("heading", { level: 1, name: "Mistakes" });
    expect(loadMistakes()).toEqual(after);
  });
});
