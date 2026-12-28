import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, configure, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { findPoolTopic, POOL_TOPICS } from "../src/data/pool";
import type { Question } from "../src/data/schemas/question-schema";
import { sanitizeGridInInput } from "../src/engine/grid-in-validator";
import { currentPracticeTest, recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import { loadActivity } from "../src/progress/activity";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, loadMistakes } from "../src/progress/mistakes";
import { loadTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";
import { routes } from "../src/routes";
import { TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";
import { FULL_TOPICS } from "./full-topics";

// The first page also loads the app, which can take over a second here
configure({ asyncUtilTimeout: 8000 });
vi.setConfig({ testTimeout: 20000 });

const topic = FULL_TOPICS.find((t) => t.slug === "boundaries")!;
const [first, second, third] = topic.questions;
const PAGE = "/practice/topic/boundaries";
const today = toIsoDay(new Date());

/** The app with its real page loading, as the browser runs it */
async function open(url: string) {
  cleanup();
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  await screen.findAllByRole("heading");
  return router;
}
const choose = (question: Question, right: boolean) => {
  const correct = "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
  fireEvent.click(screen.getAllByRole("radio")[right ? correct : (correct + 1) % 4]);
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

/** Answers three questions with Next alone: right, wrong, right */
async function threeWithoutCheck() {
  const router = await open(PAGE);
  for (const [question, right] of [[first, true], [second, false], [third, true]] as const) {
    choose(question, right);
    press("Next");
  }
  return router;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("answers given without Check", () => {
  it("count once the student exits", async () => {
    await threeWithoutCheck();
    expect(loadActivity()).toEqual({});
    press("Exit practice");
    await screen.findByRole("heading", { level: 1, name: "Practice" });
    expect(screen.getByRole("heading", { level: 3, name: topic.domain }).parentElement).toHaveTextContent("67% right");
    expect(loadActivity()).toEqual({ [today]: 3 });
    expect(Object.keys(loadMistakes())).toEqual([second.id]);
    // Back in the skill: the next question, with the results of the earlier ones
    await open(PAGE);
    expect(screen.getByRole("heading", { level: 2, name: "Question 4" })).toBeInTheDocument();
    press("Back");
    press("Back");
    expect(screen.getByText("Incorrect.")).toBeInTheDocument();
  });

  it("count when the browser's Back button is used, and only once", async () => {
    const router = await threeWithoutCheck();
    await act(() => router.navigate("/app"));
    expect(await screen.findByText("1 day in a row")).toBeInTheDocument();
    await act(() => router.navigate("/progress"));
    await act(() => router.navigate("/practice"));
    expect(loadActivity()).toEqual({ [today]: 3 });
  });

  it("count for the day they were given when the page was closed", async () => {
    const yesterday = addDays(today, -1);
    const at = new Date(`${yesterday}T12:00:00`).getTime();
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify({ [first.id]: { answer: (first as { correctAnswer: string }).correctAnswer, checked: false, seconds: 9, at } }));
    // Coming straight back to the skill, the answer can still be changed
    await open(PAGE);
    expect(loadTopicAnswers()[first.id].checked).toBe(false);
    await open("/app");
    expect(loadActivity()).toEqual({ [yesterday]: 1 });
    expect(loadTopicAnswers()[first.id]).toMatchObject({ checked: true, seconds: 9 });
    expect(new Date(loadTopicAnswers()[first.id].at).toDateString()).toBe(new Date(at).toDateString());
  });

  it("count when a mistake review is left", async () => {
    addMistakes([first.id, second.id, third.id], today);
    await open("/mistakes/review");
    choose(first, true);
    press("Next");
    press("Exit practice");
    expect(loadMistakes()[first.id].box).toBe(2);
    expect(loadMistakes()[second.id].box).toBe(1);
    expect(loadActivity()).toEqual({ [today]: 1 });
  });

  it("says so in the directions", async () => {
    await open(PAGE);
    press("Directions");
    expect(screen.getByText(/answers you didn't check are graded when you finish or leave/)).toBeInTheDocument();
  });
});

describe("a full practice test after skill practice", () => {
  const entry = { answer: "A", checked: true, seconds: 5 };

  it("has no question from it, in either module", () => {
    const done = POOL_TOPICS.flatMap((t) => t.questions.slice(0, 8).map(({ id }) => id));
    saveTopicAnswers(Object.fromEntries(done.map((id) => [id, entry])));
    startPracticeTest(["math"], "timed");
    const one = currentPracticeTest()!.modules["math-1"]!.questionIds;
    recordPracticeModule("math", 1, {}, Date.now(), "run");
    const two = currentPracticeTest()!.modules["math-2"]!.questionIds;
    expect([...one, ...two].filter((id) => done.includes(id))).toEqual([]);
  });

  it("keeps its mix of levels when all the easy ones were practiced, so the score stays right", () => {
    const easy = POOL_TOPICS.flatMap((t) => t.questions.filter((q) => q.difficulty === "easy").map(({ id }) => id));
    saveTopicAnswers(Object.fromEntries(easy.map((id) => [id, entry])));
    startPracticeTest(["math"], "timed");
    const ids = currentPracticeTest()!.modules["math-1"]!.questionIds;
    expect(ids.filter((id) => easy.includes(id)).length).toBeGreaterThanOrEqual(7);
  });

  it("has no daily question and no learned mistake", () => {
    // All of Geometry but nine questions was a daily question or a learned mistake
    const geometry = POOL_TOPICS.filter((t) => t.domain === "Geometry and Trigonometry").flatMap((t) => t.questions);
    const left = (["easy", "medium", "hard"] as const).flatMap((level) => geometry.filter((q) => q.difficulty === level).slice(0, 3).map(({ id }) => id));
    const met = geometry.map(({ id }) => id).filter((id) => !left.includes(id));
    const day = (i: number) => addDays("2026-01-01", i);
    localStorage.setItem("repsat:v1:daily", JSON.stringify(Object.fromEntries(met.slice(0, 100).map((id, i) => [day(i), { questionId: id, answer: "A", correct: true }]))));
    localStorage.setItem("repsat:v1:learned", JSON.stringify(Object.fromEntries(met.slice(100).map((id) => [id, "2026-12-01"]))));
    startPracticeTest(["math"], "timed");
    const ids = currentPracticeTest()!.modules["math-1"]!.questionIds;
    expect(ids.filter((id) => met.slice(0, 100).includes(id))).toEqual([]);
    expect(ids.filter((id) => met.slice(100).includes(id))).toEqual([]);
  });
});

describe("a typed answer on a phone", () => {
  it("opens a keyboard that has a minus and a slash", async () => {
    const math = findPoolTopic("percentages")!;
    const typed = math.questions.findIndex((q) => q.type !== "mcq");
    await open("/practice/topic/percentages");
    press(/^Question \d+ of/);
    press(new RegExp(`^Question ${typed + 1},`));
    const box = screen.getByRole("textbox", { name: "Your Answer" });
    // iPhones show only digits and a point for "decimal" and "numeric"
    expect(box).toHaveAttribute("inputmode", "text");
    fireEvent.change(box, { target: { value: "-5/3" } });
    expect(box).toHaveValue("-5/3");
  });

  it("takes the long minus signs of phone keyboards and copied text", () => {
    for (const minus of ["\u2212", "\u2013", "\u2014"]) expect(sanitizeGridInInput(`${minus}9`, "")).toEqual({ value: "-9", rejectedReason: null });
  });
});
