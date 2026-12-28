import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { loadActivity } from "../src/progress/activity";
import { toIsoDay } from "../src/progress/dates";
import { loadMistakes } from "../src/progress/mistakes";
import { forgetTopicAnswers, loadTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";
import { createBackup, readBackup, restoreBackup } from "../src/storage/backup";
import { TOPIC_ANSWERS_STORAGE_KEY as KEY } from "../src/storage/storage-schema";
import { reconcile } from "../src/sync/merge";
import { FULL_TOPICS } from "./full-topics";
import type { Question } from "../src/data/schemas/question-schema";

const topic = FULL_TOPICS.find((t) => t.slug === "boundaries")!;
const [first, second, third] = topic.questions;
const total = topic.questions.length;

/** Opens a page as a new visit: nothing is left of the last one but what the browser kept */
function visit(path = "/practice/topic/boundaries") {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const letter = (question: Question, right: boolean) => {
  const correct = "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
  return right ? correct : (correct + 1) % 4;
};
const choose = (question: Question, right: boolean) => fireEvent.click(screen.getAllByRole("radio")[letter(question, right)]);
const seeResults = () => {
  press(/^Question \d+ of/);
  fireEvent.click(within(screen.getByRole("dialog", { name: "Questions" })).getByRole("button", { name: "See results" }));
};
const heading = () => screen.getByRole("heading", { level: 1 });
const entry = (question: Question, right = true) => ({ answer: "ABCD"[letter(question, right)], checked: true, seconds: 20 });

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("a topic remembers your place", () => {
  it("opens at the next question, with the earlier answers kept", () => {
    visit();
    choose(first, true);
    press("Check");
    press("Next");
    choose(second, false);
    press("Check");

    visit();
    expect(screen.getByRole("heading", { level: 2, name: "Question 3" })).toBeInTheDocument();
    press("Back");
    expect(screen.getByText("Incorrect.")).toBeInTheDocument();
    seeResults();
    expect(heading()).toHaveTextContent(`1 of 2 right so far, ${total - 2} questions left`);
  });

  it("does not count an answer twice", () => {
    visit();
    choose(first, false);
    press("Check");
    visit();
    seeResults();
    visit();
    seeResults();
    const today = toIsoDay(new Date());
    expect(loadActivity()).toEqual({ [today]: 1 });
    expect(Object.keys(loadMistakes())).toEqual([first.id]);
  });

  it("keeps an answer that wasn't checked, and grades it with the results", () => {
    visit();
    choose(first, false);
    press("Next");
    visit();
    expect(screen.getByRole("heading", { level: 2, name: "Question 2" })).toBeInTheDocument();
    expect(loadMistakes()).toEqual({});
    press("Back");
    expect(screen.getAllByRole("radio")[letter(first, false)]).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByText("Incorrect.")).not.toBeInTheDocument();
    seeResults();
    expect(Object.keys(loadMistakes())).toEqual([first.id]);
  });

  it("opens on the results once every question is done", () => {
    saveTopicAnswers(Object.fromEntries(topic.questions.map((q) => [q.id, entry(q)])));
    visit();
    expect(heading()).toHaveTextContent(`${total} of ${total} right`);
    expect(screen.getByRole("button", { name: "Start over" })).toBeInTheDocument();
  });

  it("starts over only after a yes, and leaves the mistakes alone", () => {
    visit();
    choose(first, false);
    press("Check");
    seeResults();
    press("Start over");
    press("Keep my answers");
    expect(heading()).toHaveTextContent("0 of 1");
    press("Start over");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Start over" }));
    expect(screen.getByRole("heading", { level: 2, name: "Question 1" })).toBeInTheDocument();
    expect(screen.queryByText("Incorrect.")).not.toBeInTheDocument();
    expect(Object.keys(loadMistakes())).toEqual([first.id]);
    visit();
    expect(screen.getByRole("heading", { level: 2, name: "Question 1" })).toBeInTheDocument();
  });

  it("shows how far each topic is on the Practice page", () => {
    saveTopicAnswers({ [first.id]: entry(first), [second.id]: entry(second, false) });
    visit("/practice#skills");
    const link = screen.getByRole("link", { name: `Practice Boundaries, 2 of ${total} done, 1 of 2 right` });
    expect(link).toHaveTextContent(`2 of ${total} done`);
    expect(screen.getByRole("link", { name: "Practice Transitions" })).toHaveTextContent(/\d+ questions/);
  });

  it("does not touch the topic when a mistake is practiced", () => {
    visit();
    choose(first, false);
    press("Check");
    const before = localStorage.getItem(KEY);
    visit("/mistakes/review?early=1");
    choose(first, true);
    press("Check");
    expect(localStorage.getItem(KEY)).toBe(before);
  });
});

describe("the saved answers", () => {
  it("skips what it can't read", () => {
    localStorage.setItem(KEY, JSON.stringify({ [first.id]: { ...entry(first), at: 5 }, [second.id]: { answer: 3, at: 5 }, [third.id]: "A" }));
    expect(Object.keys(loadTopicAnswers())).toEqual([first.id]);
    localStorage.setItem(KEY, "not json");
    expect(loadTopicAnswers()).toEqual({});
  });

  it("come back from a backup", () => {
    saveTopicAnswers({ [first.id]: entry(first) });
    const file = createBackup();
    localStorage.clear();
    const read = readBackup(file);
    if (!read.ok) throw new Error(read.error);
    restoreBackup(read.backup);
    expect(loadTopicAnswers()[first.id]).toMatchObject(entry(first));
  });

  it("join from two devices: the newer answer of each question wins, and a restart stays a restart", () => {
    const at = (time: number, answer?: string) => ({ ...(answer && { answer, checked: true, seconds: 9 }), at: time });
    const merged = reconcile({
      local: { [KEY]: JSON.stringify({ a: at(10, "A"), b: at(30), c: at(5, "C") }) },
      remote: { [KEY]: JSON.stringify({ a: at(20, "B"), b: at(20, "B"), d: at(7, "D") }) },
      base: {},
      forced: [],
    });
    expect(JSON.parse(merged[KEY]!)).toEqual({ a: at(20, "B"), b: at(30), c: at(5, "C"), d: at(7, "D") });
  });

  it("are forgotten only for the questions given", () => {
    saveTopicAnswers({ [first.id]: entry(first), [second.id]: entry(second) });
    forgetTopicAnswers([first.id]);
    expect(Object.keys(loadTopicAnswers())).toEqual([second.id]);
  });
});
