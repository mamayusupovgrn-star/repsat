import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { buildTestCount, getBankInfo } from "../src/data/questions";
import type { Question } from "../src/data/schemas/question-schema";
import { loadActivity } from "../src/progress/activity";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, loadMistakes, todaysReviews } from "../src/progress/mistakes";
import { nextTest } from "../src/progress/next-test";
import { loadTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";
import { createBackup, readBackup } from "../src/storage/backup";
import { saveCompletedRun } from "../src/storage/storage-service";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { reconcile } from "../src/sync/merge";
import { FULL_TOPICS } from "./full-topics";
import { validRun } from "./sync-helpers";

const topic = FULL_TOPICS.find((t) => t.slug === "boundaries")!;
const [first, second, third] = topic.questions;
const PAGE = "/practice/topic/boundaries";
const today = toIsoDay(new Date());
const tomorrow = addDays(today, 1);

function visit(path: string) {
  cleanup();
  return render(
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
const entry = (question: Question, right = true) => ({ answer: "ABCD"[letter(question, right)], checked: true, seconds: 20 });
const heading = () => screen.getByRole("heading", { level: 1 });
const seeResults = () => {
  press(/^Question \d+ of/);
  fireEvent.click(within(screen.getByRole("dialog", { name: "Questions" })).getByRole("button", { name: "See results" }));
};
/** A finished built test with the questions it really has */
const took = (build: string, section: "rw" | "math" = "math"): CompletedRunRecord => ({
  ...validRun(build, Date.now()),
  runType: section,
  moduleNumber: 1,
  build,
  submittedAnswers: Object.fromEntries(getBankInfo(section, 1, build).questions.map(({ id }) => [id, "A"])),
});

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("short and module tests", () => {
  const ids = (build: string) => getBankInfo("math", 1, build).questions.map(({ id }) => id);

  it("offer one that shares no question with the tests taken", () => {
    const runs = [took("easy-module-1")];
    const next = nextTest([...runs, took("easy-short-9")], "math", "easy-short-9")!;
    expect(ids(next.build!).filter((id) => ids("easy-module-1").includes(id))).toEqual([]);
    expect(next.build).toBe("easy-short-4");
    // And the other way round
    expect(nextTest([took("easy-short-1"), took("easy-short-2"), took("easy-module-9")], "math", "easy-module-9")!.build).toBe("easy-module-2");
  });

  it("are chosen the same way in the test builder", () => {
    saveCompletedRun(took("medium-short-1", "rw"));
    visit("/practice#build");
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Length" })).getByRole("radio", { name: "Module" }));
    expect(screen.getByRole("link", { name: /^Start test/ })).toHaveAttribute("href", "/run/rw?mode=timed&build=medium-module-2");
  });

  it("still offer one when every test left shares questions", () => {
    const runs = Array.from({ length: buildTestCount("math", "short") }, (_, i) => took(`easy-short-${i + 1}`));
    expect(nextTest([...runs, took("easy-module-2")], "math", "easy-module-2")).toMatchObject({ build: "easy-module-1" });
  });
});

describe("the missed questions of a skill", () => {
  const missTwo = () => {
    saveTopicAnswers({ [first.id]: entry(first), [second.id]: entry(second, false), [third.id]: entry(third, false) });
    addMistakes([second.id, third.id], today, tomorrow);
  };

  it("are tried again without the answer, and count as fixed", () => {
    missTwo();
    visit(`${PAGE}?view=results`);
    expect(heading()).toHaveTextContent("1 of 3 right so far");
    press("Fix 2 missed");
    expect(heading()).toHaveAccessibleName("Question 1");
    expect(screen.queryByText("Explanation")).toBeNull();
    choose(second, true);
    press("Check");
    expect(screen.getByText("Moved to step 2 of 3. Next review in 3 days.")).toBeInTheDocument();
    press("Next");
    choose(third, false);
    press("Check");
    press("Finish review");
    expect(heading()).toHaveTextContent("1 of 2 right");
    press("Done");

    expect(heading()).toHaveTextContent("1 of 3 right so far");
    expect(screen.getByRole("button", { name: "Question 2, Fixed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 3, Incorrect" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fix 1 missed" })).toBeInTheDocument();
    expect(loadMistakes()[second.id]).toMatchObject({ box: 2, dueOn: addDays(today, 3) });
    expect(loadMistakes()[third.id]).toMatchObject({ box: 1, dueOn: tomorrow });
    expect(loadActivity()).toEqual({ [today]: 2 });
  });

  it("are fixed by a review on the Mistakes page too, until they are missed again", () => {
    missTwo();
    answerMistake(second.id, true, tomorrow);
    for (const day of [1, 4, 11]) answerMistake(third.id, true, addDays(today, day));
    visit(`${PAGE}?view=results`);
    expect(screen.getByText("Fixed 2")).toBeInTheDocument();
    expect(screen.getByText("Missed 0")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Fix/ })).toBeNull();
    addMistakes([third.id], today);
    visit(`${PAGE}?view=results`);
    expect(screen.getByRole("button", { name: "Fix 1 missed" })).toBeInTheDocument();
  });

  it("can be fixed after they were removed from the mistakes", () => {
    saveTopicAnswers({ [first.id]: entry(first, false), [second.id]: entry(second, false) });
    visit(`${PAGE}?view=fix`);
    choose(first, true);
    press("Next");
    press("Exit practice");
    expect(screen.getByRole("button", { name: "Question 1, Fixed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fix 1 missed" })).toBeInTheDocument();
  });

  it("come back the next day, and don't count as reviews done today", () => {
    visit(PAGE);
    choose(first, false);
    press("Check");
    expect(screen.getByText("Added to your mistakes. It comes back tomorrow.")).toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1, dueOn: tomorrow });
    expect(todaysReviews(loadMistakes(), today)).toEqual({ ids: [], done: 0, waiting: 0 });
    // Reviews that were answered do count, right or wrong
    addMistakes([second.id, third.id], today);
    answerMistake(second.id, true, today);
    answerMistake(third.id, false, today);
    expect(todaysReviews(loadMistakes(), today)).toEqual({ ids: [], done: 2, waiting: 0 });
  });
});

describe("Focus next", () => {
  it("leaves out a topic with only a few answers", () => {
    const algebra = FULL_TOPICS.find((t) => t.slug === "linear-functions")!.questions.slice(0, 2);
    saveTopicAnswers(Object.fromEntries(algebra.map((q) => [q.id, { answer: "9876", checked: true, seconds: 9 }])));
    visit("/app");
    const card = screen.getByRole("region", { name: "Focus next" });
    expect(card).not.toHaveTextContent("Algebra");
    expect(card).toHaveTextContent("Answer at least 5 questions in a topic to see how it's going");
    saveTopicAnswers(Object.fromEntries(topic.questions.slice(0, 5).map((q) => [q.id, entry(q)])));
    visit("/app");
    expect(within(screen.getByRole("region", { name: "Focus next" })).getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Focus next" })).toHaveTextContent("5 of 5 right");
  });
});

describe("the next step", () => {
  it("after a finished skill is the next unfinished one of its topic, and Done goes back to its place", () => {
    saveTopicAnswers(Object.fromEntries(topic.questions.map((q) => [q.id, entry(q)])));
    visit(PAGE);
    fireEvent.click(screen.getByRole("link", { name: "Next skill: Form, Structure, and Sense" }));
    expect(heading()).toHaveAccessibleName("Question 1");
    visit(PAGE);
    press("Done");
    expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument();
  });

  it("after a hard test that went badly is an easier one", () => {
    const runs = [took("hard-short-1")];
    expect(nextTest(runs, "math", "hard-short-1", 0)).toMatchObject({ name: "medium test 1", build: "medium-short-1" });
    expect(nextTest(runs, "math", "hard-short-1", 50)).toMatchObject({ name: "test 2", build: "hard-short-2" });
    expect(nextTest([took("easy-short-1")], "math", "easy-short-1", 0)).toMatchObject({ name: "test 2", build: "easy-short-2" });
    saveCompletedRun({ ...runs[0], correctCount: 0, accuracyPercent: 0 });
    visit("/review/hard-short-1");
    expect(screen.getByRole("button", { name: "Start medium test 1" })).toBeInTheDocument();
  });

  it("after a built test opens the skill missed most, not only its topic", () => {
    const run = took("hard-short-1");
    const missed = getBankInfo("math", 1, "hard-short-1").questions.find((q) => q.domain === "Algebra")!;
    const skill = FULL_TOPICS.find((t) => t.questions.some(({ id }) => id === missed.id))!;
    const right = (id: string) => {
      const q = FULL_TOPICS.flatMap((t) => t.questions).find((x) => x.id === id)!;
      return q.type === "mcq" ? q.correctAnswer : (q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);
    };
    saveCompletedRun({ ...run, submittedAnswers: Object.fromEntries(Object.keys(run.submittedAnswers).map((id) => [id, id === missed.id ? null : right(id)])) });
    visit("/review/hard-short-1");
    const next = screen.getByRole("region", { name: "Practice next" });
    expect(next).toHaveTextContent(new RegExp(`You missed 1 of \\d Algebra questions, in ${skill.skill}\\.`));
    expect(within(next).getByRole("link", { name: `Practice ${skill.skill}` })).toHaveAttribute("href", `/practice/topic/${skill.slug}`);
  });
});

describe("marks and highlights in a skill", () => {
  const mark = () => {
    visit(PAGE);
    press(/Mark for Review/i);
    press(/cross.?out/i);
    fireEvent.click(screen.getAllByRole("button", { name: /^Cross out/i })[0]);
  };

  it("are there on the next visit, also without an answer, until the skill is started over", () => {
    mark();
    visit(PAGE);
    expect(heading()).toHaveAccessibleName("Question 1");
    expect(screen.getByRole("button", { name: /Mark(ed)? for Review/i })).toHaveAttribute("aria-pressed", "true");
    expect(loadTopicAnswers()).toEqual({});
    choose(first, false);
    seeResults();
    press("Start over");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Start over" }));
    expect(screen.getByRole("button", { name: /Mark(ed)? for Review/i })).toHaveAttribute("aria-pressed", "false");
  });

  it("go into the backup, and the newer ones win between devices", () => {
    mark();
    expect(readBackup(createBackup()).ok).toBe(true);
    const KEY = "repsat:v1:topic-marks" as const;
    expect(JSON.parse(createBackup()).data[KEY]).toContain(first.id);
    const at = (n: number) => JSON.stringify({ [first.id]: { flagged: n === 2, crossedOut: [], highlights: [], at: n } });
    expect(reconcile({ local: { [KEY]: at(1) }, remote: { [KEY]: at(2) }, base: {}, forced: [] })[KEY]).toBe(at(2));
  });
});
