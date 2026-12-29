import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App, { loader } from "../src/App";
import { POOL_TOPICS } from "../src/data/pool";
import type { QuestionInfo } from "../src/data/schemas/question-schema";
import { loadActivity } from "../src/progress/activity";
import { loadDailyAttempts, pickDailyQuestion, saveDailyAttempt } from "../src/progress/daily";
import { dailyQuestion } from "../src/progress/daily-question";
import { addDays } from "../src/progress/dates";
import { addMistakes } from "../src/progress/mistakes";
import { saveTopicAnswers } from "../src/progress/topic-answers";

const DAY = "2027-01-12";
const NEXT = "2027-01-13";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(new Date(2027, 0, 12, 22));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const show = async () => {
  const router = createMemoryRouter([{ path: "*", element: <App />, loader }], { initialEntries: ["/daily"] });
  await act(async () => void render(<RouterProvider router={router} />));
};
/** The page is looked at again the next morning */
const nextMorning = () =>
  act(async () => {
    vi.setSystemTime(new Date(2027, 0, 13, 8));
    window.dispatchEvent(new Event("focus"));
  });
const answerRight = (question: QuestionInfo) => {
  if (question.type === "mcq") fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(question.correctAnswer)]);
  else fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: question.acceptedAnswers.displayAnswer.split(" ")[0] } });
};
const practiced = (ids: string[]) => saveTopicAnswers(Object.fromEntries(ids.map((id) => [id, { answer: "A", checked: true, seconds: 5 }])));

describe("a daily question page left open overnight", () => {
  it("shows the new day's question once the old one was answered", async () => {
    saveDailyAttempt(DAY, { questionId: pickDailyQuestion(DAY).id, answer: "A", correct: true });
    await show();
    expect(screen.getByRole("heading", { name: "You answered today's question" })).toBeInTheDocument();
    await nextMorning();
    expect(screen.queryByRole("heading", { name: "You answered today's question" })).toBeNull();
    const question = dailyQuestion(NEXT);
    answerRight(question);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(loadDailyAttempts()[NEXT]).toMatchObject({ questionId: question.id, correct: true });
  });

  it("keeps a question that isn't answered yet, and counts it for the day it is answered", async () => {
    await show();
    const question = pickDailyQuestion(DAY);
    answerRight(question);
    await nextMorning();
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(loadDailyAttempts()).toEqual({ [NEXT]: expect.objectContaining({ questionId: question.id, correct: true }) });
    expect(loadActivity()).toEqual({ [NEXT]: 1 });
  });
});

describe("the daily question", () => {
  it("is one the student hasn't met", () => {
    const usual = pickDailyQuestion(DAY);
    expect(dailyQuestion(DAY).id).toBe(usual.id);
    practiced([usual.id]);
    const other = dailyQuestion(DAY);
    expect(other.id).not.toBe(usual.id);
    expect(POOL_TOPICS.find(({ questions }) => questions.includes(other))).toBe(POOL_TOPICS.find(({ questions }) => questions.includes(usual)));
    addMistakes([other.id], DAY);
    expect([usual.id, other.id]).not.toContain(dailyQuestion(DAY).id);
  });

  it("comes from the next skill of the section when the whole skill is done, and from all of them when everything is", () => {
    const usual = pickDailyQuestion(DAY);
    practiced(POOL_TOPICS.find(({ questions }) => questions.includes(usual))!.questions.map(({ id }) => id));
    const next = dailyQuestion(DAY);
    expect(next.section).toBe(usual.section);
    expect(next.id).toBe(pickDailyQuestion(addDays(DAY, 2)).id);
    practiced(POOL_TOPICS.flatMap(({ questions }) => questions.map(({ id }) => id)));
    expect(dailyQuestion(DAY).id).toBe(usual.id);
  });

  it("stays the answered one for the rest of the day", () => {
    const question = dailyQuestion(DAY);
    saveDailyAttempt(DAY, { questionId: question.id, answer: "A", correct: true });
    expect(dailyQuestion(DAY).id).toBe(question.id);
  });
});
