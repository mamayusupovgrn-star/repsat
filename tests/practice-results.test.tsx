import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { FULL_TOPICS } from "./full-topics";
import type { Question } from "../src/data/schemas/question-schema";

const mcq = FULL_TOPICS.find((topic) => topic.section === "math")!.questions.filter((q) => q.type === "mcq" && !q.assets?.length);
const level = (difficulty: string, count: number) => mcq.filter((q) => q.difficulty === difficulty).slice(0, count);
/** 1 and 2 easy, 3 and 4 medium, 5 hard */
const set = [...level("easy", 2), ...level("medium", 2), ...level("hard", 1)];

const onExit = vi.fn();
/** The Back button of the browser */
function BrowserBack() {
  const navigate = useNavigate();
  return <button type="button" onClick={() => navigate(-1)}>Browser back</button>;
}
function practise(questions: Question[]) {
  render(
    <MemoryRouter>
      <PracticePlayer title="Skill" questions={questions} finishLabel="See results" onExit={onExit} onResult={() => {}} />
      <BrowserBack />
    </MemoryRouter>,
  );
}

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const choose = (question: Question, right: boolean) => {
  const correct = "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
  fireEvent.click(screen.getAllByRole("radio")[right ? correct : (correct + 1) % 4]);
};
/** Answers from question 1 on: true is right, false is wrong, null is left empty. Then ends the set. */
function finish(questions: Question[], answers: Array<boolean | null>) {
  practise(questions);
  answers.forEach((right, i) => {
    if (i > 0) press("Next");
    if (right !== null) choose(questions[i], right);
  });
  if (answers.length === questions.length) press("See results");
  else {
    press(/^Question \d+ of/);
    fireEvent.click(within(screen.getByRole("dialog", { name: "Questions" })).getByRole("button", { name: "See results" }));
  }
}
const heading = () => screen.getByRole("heading", { level: 1 });

beforeEach(() => {
  localStorage.clear();
  onExit.mockClear();
});
afterEach(cleanup);

describe("the results of a practice set", () => {
  it("counts only the questions that were answered", () => {
    finish(set, [true]);
    expect(heading()).toHaveTextContent("1 of 1 right so far, 4 questions left");
  });

  it("maps every question under its level", () => {
    finish(set, [true, false, true]);
    const map = (name: string) => within(screen.getByRole("list", { name })).getAllByRole("button").map((tile) => tile.getAttribute("aria-label"));
    expect(map("Easy")).toEqual(["Question 1, Correct", "Question 2, Incorrect"]);
    expect(map("Medium")).toEqual(["Question 3, Correct", "Question 4, Not done"]);
    expect(map("Hard")).toEqual(["Question 5, Not done"]);
  });

  it("keeps one map when the questions are not in order of level", () => {
    const mixed = [set[4], set[0], set[2]];
    finish(mixed, [true, true, false]);
    expect(within(screen.getByRole("list", { name: "Questions" })).getAllByRole("button")).toHaveLength(3);
    expect(screen.queryByRole("list", { name: "Easy" })).not.toBeInTheDocument();
  });

  it("goes on after the last answered question", () => {
    finish(set, [null, true]);
    press("Keep going from 3");
    expect(screen.getByRole("heading", { level: 1, name: "Question 3" })).toBeInTheDocument();
  });

  it("goes back to a skipped question when the end was reached", () => {
    finish(set, [true, null, true, true, true]);
    expect(heading()).toHaveTextContent("4 of 4 right so far, 1 question left");
    press("Keep going from 2");
    expect(screen.getByRole("heading", { level: 1, name: "Question 2" })).toBeInTheDocument();
  });

  it("opens a question from the map", () => {
    finish(set, [true, false]);
    press("Question 2, Incorrect");
    expect(screen.getByRole("heading", { level: 1, name: "Question 2" })).toBeInTheDocument();
    expect(screen.getByText("Explanation")).toBeInTheDocument();
  });

  it("goes back to the results from a question opened there", async () => {
    finish(set, [true, false, null, true]);
    press("Question 2, Incorrect");
    press("Back to results");
    await vi.waitFor(() => expect(heading()).toHaveTextContent("2 of 3 right so far, 2 questions left"));
    expect(screen.getByRole("button", { name: "Question 2, Incorrect" })).toHaveFocus();
  });

  it("does the same with the browser's Back button, and after moving on to another question", async () => {
    finish(set, [true, false, null, true]);
    press("Question 2, Incorrect");
    press("Next");
    press("Browser back");
    await vi.waitFor(() => expect(heading()).toHaveTextContent("2 of 3 right so far, 2 questions left"));
  });

  it("counts an answer given to a question opened there", async () => {
    finish(set, [true, false]);
    press("Question 3, Not done");
    choose(set[2], true);
    expect(screen.getByRole("button", { name: "Check" })).toBeEnabled();
    press("Browser back");
    await vi.waitFor(() => expect(heading()).toHaveTextContent("2 of 3 right so far, 2 questions left"));
  });

  it("has no way back to the results when the student goes on", () => {
    finish(set, [true, false]);
    press("Keep going from 3");
    expect(screen.queryByRole("button", { name: "Back to results" })).not.toBeInTheDocument();
  });

  it("shows which questions are marked for review", () => {
    practise(set);
    press("Mark for Review");
    choose(set[0], true);
    press(/^Question \d+ of/);
    fireEvent.click(within(screen.getByRole("dialog", { name: "Questions" })).getByRole("button", { name: "See results" }));
    expect(screen.getByRole("button", { name: "Question 1, Correct, Marked for review" })).toBeInTheDocument();
    expect(screen.getByText("Marked 1")).toBeInTheDocument();
  });

  it("says nothing of marks when there are none", () => {
    finish(set, [true]);
    expect(screen.queryByText(/^Marked/)).not.toBeInTheDocument();
  });

  it("goes over only the missed ones, and comes back", async () => {
    finish(set, [true, false, null, false]);
    press("Fix 2 missed");
    const review = screen.getByRole("dialog");
    expect(within(review).getByText(/^Mistake 1 of 2/)).toBeInTheDocument();
    expect(within(review).queryByRole("group", { name: "Questions to review" })).not.toBeInTheDocument();
    press("Next mistake");
    press("Finish");
    expect(screen.getByRole("heading", { name: "All 2 mistakes reviewed" })).toBeInTheDocument();
    press("Back to results");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(heading()).toHaveTextContent("1 of 3 right so far, 2 questions left");
  });

  it("offers Done when nothing is left or missed", () => {
    finish(set.slice(0, 2), [true, true]);
    expect(heading()).toHaveTextContent(/^2 of 2 right$/);
    expect(screen.queryByRole("button", { name: /^(Keep going|Fix)/ })).not.toBeInTheDocument();
    press("Done");
    expect(onExit).toHaveBeenCalledOnce();
  });

  it("says so when nothing was answered", () => {
    finish(set, [null]);
    expect(heading()).toHaveTextContent("No answers yet");
    press("Start from 1");
    expect(screen.getByRole("heading", { level: 1, name: "Question 1" })).toBeInTheDocument();
  });
});
