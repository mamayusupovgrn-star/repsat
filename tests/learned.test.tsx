import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import type { Question } from "../src/data/schemas/question-schema";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, learnedMistakes, loadMistakes } from "../src/progress/mistakes";
import { LEARNED_STORAGE_KEY } from "../src/storage/storage-schema";
import { reconcile } from "../src/sync/merge";

const today = toIsoDay(new Date());
const [first, second, third] = getQuestionBank("math").questions;

beforeEach(() => localStorage.clear());
afterEach(cleanup);

/** Right on the first two reviews, so the third one is due on the given day */
function almostLearned(question: Question, due = today) {
  addMistakes([question.id], addDays(due, -10));
  answerMistake(question.id, true, addDays(due, -10));
  answerMistake(question.id, true, addDays(due, -7));
}

function learn(question: Question, day = today) {
  almostLearned(question, day);
  answerMistake(question.id, true, day);
}

function show(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function answerRight(question: Question) {
  if (question.type === "mcq") fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(question.correctAnswer)]);
  else fireEvent.change(screen.getByRole("textbox"), { target: { value: question.acceptedAnswers.displayAnswer.split(" ")[0] } });
}

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("Learned mistakes", () => {
  it("keeps a mistake that was right three times, newest first", () => {
    learn(first, "2027-01-20");
    learn(second, "2027-02-20");
    expect(loadMistakes()).toEqual({});
    expect(learnedMistakes().map(({ question, learnedOn }) => [question.id, learnedOn])).toEqual([
      [second.id, "2027-02-20"],
      [first.id, "2027-01-20"],
    ]);
  });

  it("goes back to being a mistake when it is missed again", () => {
    learn(first, "2027-01-20");
    addMistakes([first.id], "2027-03-01");
    expect(learnedMistakes()).toEqual([]);
    expect(JSON.parse(localStorage.getItem(LEARNED_STORAGE_KEY)!)).toEqual({});
    learn(first, "2027-04-01");
    expect(learnedMistakes()[0].learnedOn).toBe("2027-04-01");
  });

  it("does not count a question that is in the queue, left the bank, or can't be read", () => {
    addMistakes([first.id], today);
    localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify({ [first.id]: today, GONE: today, [second.id]: 5, [third.id]: today }));
    expect(learnedMistakes().map(({ question }) => question.id)).toEqual([third.id]);
    localStorage.setItem(LEARNED_STORAGE_KEY, "not json");
    expect(learnedMistakes()).toEqual([]);
  });

  it("does not count a mistake that was only removed", () => {
    almostLearned(first);
    show("/mistakes");
    fireEvent.click(screen.getByRole("button", { name: /^Remove from mistakes/ }));
    expect(learnedMistakes()).toEqual([]);
  });

  it("keeps what both devices learned, with the later day", () => {
    const merged = reconcile({
      local: { [LEARNED_STORAGE_KEY]: '{"a":"2027-01-05","b":"2027-01-01"}' },
      remote: { [LEARNED_STORAGE_KEY]: '{"b":"2027-02-01","c":"2027-01-03"}' },
      base: {},
      forced: [],
    });
    expect(JSON.parse(merged[LEARNED_STORAGE_KEY]!)).toEqual({ a: "2027-01-05", b: "2027-02-01", c: "2027-01-03" });
  });
});

describe("The moment a mistake is learned", () => {
  it("shows when the third right answer is checked", () => {
    almostLearned(first);
    show("/mistakes/review");
    answerRight(first);
    press("Check");
    const moment = screen.getByRole("region", { name: "Learned" });
    expect(within(moment).getByText("Right three times. This is your first one.")).toBeInTheDocument();
    expect(moment).toHaveAttribute("data-fresh", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Correct. Learned.");
  });

  it("counts the ones learned before", () => {
    learn(second, addDays(today, -1));
    almostLearned(first);
    show("/mistakes/review");
    answerRight(first);
    press("Check");
    expect(screen.getByText("Right three times. That makes 2 learned.")).toBeInTheDocument();
  });

  it("does not show for a step that isn't the last", () => {
    addMistakes([first.id], today);
    show("/mistakes/review");
    answerRight(first);
    press("Check");
    expect(screen.queryByRole("region", { name: "Learned" })).not.toBeInTheDocument();
  });

  it("shows on the end screen when nothing was checked on the way", () => {
    almostLearned(first);
    almostLearned(second);
    show("/mistakes/review");
    answerRight(first);
    press("Next");
    answerRight(second);
    press("Finish review");
    const moment = screen.getByRole("region", { name: "2 mistakes learned" });
    expect(moment).toHaveAttribute("data-fresh", "true");
    expect(within(moment).getByText("Right three times each. These are your first ones.")).toBeInTheDocument();
  });

  it("doesn't play twice: it stays still on the end screen once it was seen", () => {
    almostLearned(first);
    almostLearned(second);
    show("/mistakes/review");
    answerRight(first);
    press("Check");
    press("Next");
    press("Finish review");
    expect(screen.getByRole("region", { name: "Learned" })).toHaveAttribute("data-fresh", "false");
  });
});

describe("Learned on the Mistakes page", () => {
  it("shows the count, what is left, and the questions", () => {
    learn(first);
    learn(second, addDays(today, -3));
    addMistakes([third.id], today);
    show("/mistakes");
    const box = screen.getByRole("region", { name: "Learned" });
    expect(box).toHaveTextContent("2learned, 1 still coming back");
    const list = screen.getByText("See what you learned").closest("details")!;
    expect(list).not.toHaveAttribute("open");
    expect(within(list).getAllByRole("listitem", { hidden: true })).toHaveLength(2);
    expect(list).toHaveTextContent(first.domain);
  });

  it("is not there before the first one", () => {
    addMistakes([third.id], today);
    show("/mistakes");
    expect(screen.queryByRole("region", { name: "Learned" })).not.toBeInTheDocument();
    expect(screen.queryByText("See what you learned")).not.toBeInTheDocument();
  });
});
