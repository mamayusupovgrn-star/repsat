import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import App, { loader } from "../src/App";
import { POOL_TOPICS, skillOf, findPoolTopic } from "../src/data/pool";
import { findQuestion } from "../src/data/question-store";
import type { Question } from "../src/data/schemas/question-schema";
import { loadMistakes } from "../src/progress/mistakes";
import { loadTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";

const net = vi.hoisted(() => ({ down: false }));
vi.mock("../src/data/question-store", async (original) => {
  const store = await original<typeof import("../src/data/question-store")>();
  return {
    ...store,
    loadQuestions: (ids: string[]) => (net.down ? Promise.reject(new Error("offline")) : store.loadQuestions(ids)),
    findQuestion: (id: string) => (net.down ? undefined : store.findQuestion(id)),
  };
});

const ALL = POOL_TOPICS.flatMap(({ questions }) => questions.map(({ id }) => findQuestion(id)!));
const RW = ALL.filter(({ section }) => section === "rw");
const MATH = ALL.filter(({ section }) => section === "math");

function show(path: string) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));
/** The question on the screen */
const current = (from = ALL): Question => {
  const shown = document.querySelector(".a-test")!.textContent!;
  const choices = [...document.querySelectorAll('[role="radio"]')].length;
  const about = document.querySelector(".a-test-prompt")!.textContent!;
  const found = from.filter((q) => (q.type === "mcq" ? choices === 4 : choices === 0) && plain(q).every((part) => shown.includes(part) || about.includes(part)));
  expect(found.length).toBeGreaterThan(0);
  return found[0];
};
/** Leaves only these to do: easy to tell apart on the screen */
const only = (from: Question[], n: number) => {
  const clear = from.filter((q) => plain(q).join("").length > 60);
  const left = Array.from({ length: n }, (_, i) => clear[Math.floor((i * clear.length) / n)]);
  done(from.filter((q) => !left.includes(q)));
  return left;
};
/** Pieces of a question without formulas or marks, enough to find it */
const plain = (q: Question) => [q.passage ?? "", q.prompt].map((text) => text.split(/[$*_\n<>\\]/).reduce((a, b) => (b.length > a.length ? b : a), "").trim());
const answer = (question: Question, right: boolean) => {
  if (question.type === "mcq") {
    const at = "ABCD".indexOf(question.correctAnswer);
    fireEvent.click(screen.getAllByRole("radio")[right ? at : (at + 1) % 4]);
  } else {
    fireEvent.change(screen.getByRole("textbox"), { target: { value: right ? question.acceptedAnswers.displayAnswer.split(" ")[0] : "99999" } });
  }
};
const done = (questions: Question[]) => saveTopicAnswers(Object.fromEntries(questions.map(({ id }) => [id, { answer: "A", checked: true, seconds: 5 }])));
const level = (name: string) => {
  press(/^Question \d+$/);
  fireEvent.click(within(screen.getByRole("group", { name: "Next questions" })).getByRole("button", { name }));
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("the two piles on Practice", () => {
  const pile = (name: RegExp) => screen.getByRole("link", { name });

  it("say how many questions wait, and lead to them", () => {
    show("/practice");
    expect(pile(/^Random Reading and Writing/)).toHaveTextContent(`${RW.length.toLocaleString("en-US")} questions`);
    expect(pile(/^Random Math/)).toHaveAttribute("href", "/practice/random/math");
    done(RW.slice(0, 21));
    show("/practice");
    expect(pile(/^Random Reading and Writing/)).toHaveTextContent(`${(RW.length - 21).toLocaleString("en-US")} not done yet`);
    done(RW);
    show("/practice");
    expect(pile(/^Random Reading and Writing/)).toHaveTextContent(`All ${RW.length.toLocaleString("en-US")} done`);
  });
});

describe("random questions", () => {
  it("come from the whole section, only ones not done, without an end", () => {
    const left = only(RW, 4);
    show("/practice/random/rw");
    const seen = new Set<string>();
    for (let i = 1; i <= left.length; i++) {
      expect(button(`Question ${i}`)).toBeInTheDocument();
      const question = current(left);
      seen.add(question.id);
      answer(question, true);
      press("Check");
      press(i < left.length ? "Next" : "See results");
    }
    expect(seen.size).toBe(left.length);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(`${left.length} of ${left.length} right`);
  });

  it("hide the skill until the answer is checked, then count for that skill", () => {
    const [last] = RW.filter(({ id }) => skillOf(id) === "transitions");
    done(RW.filter((q) => q !== last));
    show("/practice/random/rw");
    const skill = findPoolTopic("transitions")!.skill;
    expect(document.body).not.toHaveTextContent(skill);
    expect(document.body).not.toHaveTextContent(last.domain);
    answer(last, false);
    press("Check");
    expect(screen.getByText(`Skill: ${skill}`)).toBeInTheDocument();
    expect(loadTopicAnswers()[last.id]).toMatchObject({ checked: true });
    expect(Object.keys(loadMistakes())).toEqual([last.id]);
  });

  it("change to the chosen level at once, and stay at it", () => {
    show("/practice/random/math");
    level("Hard");
    expect(button("Question 1")).toBeInTheDocument();
    for (let i = 0; i < 6; i++) {
      expect(document.querySelector(".a-test-about")).toHaveTextContent(/^Hard$/);
      press("Next");
    }
    // An answered question stays; the next one has the new level
    fireEvent.click(button(/^Question 7$/));
    fireEvent.click(button(/^Close question list$/));
    const question = current(MATH);
    answer(question, true);
    level("Easy");
    expect(button("Question 7")).toBeInTheDocument();
    expect(document.querySelector(".a-test-about")).toHaveTextContent(/^Hard$/);
    press("Next");
    expect(button("Question 8")).toBeInTheDocument();
    expect(document.querySelector(".a-test-about")).toHaveTextContent(/^Easy$/);
  });

  it("end when the student wants, and can go on from the results", () => {
    const left = only(MATH, 8);
    show("/practice/random/math");
    answer(current(left), true);
    press("Next");
    press("Next"); // skipped
    press(/^Question 3$/);
    press("See results");
    // Skipped ones are not part of it: they come again another day
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("1 of 1 right");
    press("Keep going");
    expect(button("Question 2")).toBeInTheDocument();
    press("Back");
    expect(button("Question 1")).toBeInTheDocument();
  });

  it("keep an answer that wasn't checked, also when the results are opened from here", () => {
    const left = only(MATH, 8);
    show("/practice/random/math");
    const question = current(left);
    answer(question, true);
    void loader({ request: new Request("http://localhost/practice/random/math") });
    expect(loadTopicAnswers()[question.id].checked).toBe(false);
    void loader({ request: new Request("http://localhost/practice") });
    expect(loadTopicAnswers()[question.id].checked).toBe(true);
  });

  it("start again from all of them, for practice only, once all are done", () => {
    done(MATH);
    const before = localStorage.getItem("repsat:v1:topic-answers");
    show("/practice/random/math");
    answer(current(MATH), false);
    press("Check");
    expect(screen.getByText(/practice only/i)).toBeInTheDocument();
    expect(localStorage.getItem("repsat:v1:topic-answers")).toBe(before);
  });

  it("say so when the next one can't be downloaded, and go on once it can", async () => {
    show("/practice/random/math");
    net.down = true;
    press("Next");
    expect(await screen.findByRole("alert")).toHaveTextContent("The next question didn't load");
    expect(button("Question 1")).toBeInTheDocument();
    net.down = false;
    press("Next");
    expect(button("Question 2")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("leave for the Practice page", async () => {
    show("/practice/random/math");
    press("Exit practice");
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument());
  });
});
