import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getBankInfo } from "../src/data/questions";
import { currentPracticeTest, loadPracticeTests, practiceTestResult, recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import { pickDailyQuestion } from "../src/progress/daily";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, loadMistakes, todaysReviews } from "../src/progress/mistakes";
import type { SectionType } from "../src/data/schemas/question-schema";
import type { CompletedRunRecord } from "../src/storage/storage-schema";
import { findEarlierRuns, saveCompletedRun } from "../src/storage/storage-service";
import { validRun } from "./sync-helpers";

const show = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const today = toIsoDay(new Date());
const region = (name: string) => screen.getByRole("region", { name });

/** Hands in modules of the full test that is going on, each saved as a run of its own */
function handIn(modules: Array<[SectionType, 1 | 2]>) {
  for (const [section, stage] of modules) {
    const runId = `${section}-${stage}-run`;
    const ids = currentPracticeTest()!.modules[`${section}-${stage}`]!.questionIds;
    const answers = Object.fromEntries(ids.map((id) => [id, "A"]));
    saveCompletedRun({
      ...validRun(runId, Date.now()),
      runType: section,
      build: `pt-${stage}`,
      moduleTitle: `Practice test · ${section} · Module ${stage}`,
      elapsedSeconds: 600,
      submittedAnswers: answers,
    });
    recordPracticeModule(section, stage, answers, Date.now(), runId);
  }
}
const ALL: Array<[SectionType, 1 | 2]> = [["rw", 1], ["rw", 2], ["math", 1], ["math", 2]];

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("a finished full practice test", () => {
  it("is one row on Progress, with its own score", () => {
    startPracticeTest(["rw", "math"], "timed");
    handIn(ALL);
    const test = loadPracticeTests()[0];
    const { total, sections } = practiceTestResult(test);
    show("/progress");
    const rows = within(region("Tests")).getAllByRole("listitem");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("Full practice test");
    expect(rows[0]).toHaveTextContent(String(total!.score));
    expect(rows[0]).toHaveTextContent(`40 min · ${sections[0].correct + sections[1].correct} of 98 right`);
    expect(within(rows[0]).getByRole("link")).toHaveAttribute("href", `/test?id=${test.id}`);
    expect(region("Your practice")).toHaveTextContent(/^Your practice1test/);
  });

  it("is done today and the last test on Today, with its score", () => {
    startPracticeTest(["rw", "math"], "timed");
    handIn(ALL);
    const test = loadPracticeTests()[0];
    const score = practiceTestResult(test).total!.score;
    show("/app");
    const done = within(screen.getByRole("list", { name: "The rest of today" })).getByRole("link", { name: /Full practice test/ });
    expect(done).toHaveTextContent(`Done today · about ${score}`);
    expect(done).toHaveAttribute("href", `/test?id=${test.id}`);
    expect(within(region("Last test")).getByRole("link")).toHaveTextContent(new RegExp(`Full practice test.*${score}`));
  });

  it("isn't done for today while modules are left", () => {
    startPracticeTest(["rw", "math"], "timed");
    handIn(ALL.slice(0, 1));
    show("/app");
    expect(screen.getByRole("list", { name: "The rest of today" })).not.toHaveTextContent("Done today");
    const upNext = screen.getByRole("region", { name: "Full practice test" });
    expect(upNext).toHaveTextContent("Go on where you stopped");
    expect(within(upNext).getByRole("link")).toHaveAttribute("href", "/test");
  });

  it("is named by its section when it had only one", () => {
    startPracticeTest(["math"], "timed");
    handIn(ALL.slice(2));
    show("/progress");
    expect(within(region("Tests")).getAllByRole("link").map((link) => link.textContent)).toEqual(["Practice test · Math"]);
  });

  it("shows its modules again once one of them is gone", () => {
    startPracticeTest(["math"], "timed");
    handIn(ALL.slice(2));
    localStorage.setItem("repsat:v1:history", JSON.stringify([JSON.parse(localStorage.getItem("repsat:v1:history")!)[0]]));
    show("/progress");
    expect(within(region("Tests")).getByRole("link")).toHaveTextContent("Practice test · math · Module 2");
  });
});

describe("the change since an earlier test", () => {
  const run = (runId: string, build?: string): CompletedRunRecord => ({ ...validRun(runId, Date.now()), runType: "math", moduleNumber: 1, build });

  it("compares only tests of the same kind", () => {
    const runs = [run("a", "easy-short-2"), run("b"), run("c", "hard-short-1"), run("d", "easy-module-1"), run("e", "easy-short-1"), run("f")];
    const earlier = (id: string) => findEarlierRuns(runs, id).map(({ runId }) => runId);
    expect(earlier("a")).toEqual(["e"]);
    expect(earlier("b")).toEqual(["f"]);
    expect(earlier("c")).toEqual([]);
    // Module 2 of a full test is harder for one student and easier for the next
    expect(findEarlierRuns([run("p", "pt-2"), run("q", "pt-2")], "p")).toEqual([]);
  });

  it("says which kind", () => {
    [run("f"), run("e", "easy-short-1"), run("d", "easy-short-2"), run("b")].forEach(saveCompletedRun);
    show("/review/d");
    expect(screen.getByText("Since your last easy short test")).toBeInTheDocument();
    cleanup();
    show("/review/b");
    expect(screen.getByText("Since your last set")).toBeInTheDocument();
    cleanup();
    show("/review/e");
    expect(screen.queryByText(/^Since your last/)).toBeNull();
  });

  it("names the kind of a new best", () => {
    saveCompletedRun({ ...run("f"), submittedAnswers: {}, correctCount: 0 });
    const [first] = getBankInfo("math", 2).questions;
    const answer = "correctAnswer" in first ? first.correctAnswer : "";
    saveCompletedRun({ ...run("g"), moduleNumber: 2, submittedAnswers: { [first.id]: answer }, correctCount: 1 });
    show("/review/g");
    expect(screen.getByText("New best in Math")).toBeInTheDocument();
  });
});

describe("a missed daily question", () => {
  it("comes back tomorrow, and isn't a review done today", () => {
    show("/daily");
    const question = pickDailyQuestion(today);
    if (question.type === "mcq") fireEvent.click(screen.getAllByRole("radio")[("ABCD".indexOf(question.correctAnswer) + 1) % 4]);
    else fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "987" } });
    fireEvent.click(screen.getByRole("button", { name: /^Check/ }));
    expect(screen.getByText(/It comes back tomorrow for another try/)).toBeInTheDocument();
    expect(loadMistakes()[question.id]).toMatchObject({ box: 1, dueOn: addDays(today, 1) });
    expect(todaysReviews(loadMistakes(), today)).toEqual({ ids: [], done: 0, waiting: 0 });
    cleanup();
    show("/app");
    expect(screen.getByRole("link", { name: /Daily question/ })).toHaveTextContent("Done. It comes back tomorrow");
    expect(screen.queryByText(/mistakes? reviewed/)).toBeNull();
  });
});

describe("the topic tanks", () => {
  it("count the daily question", () => {
    const question = pickDailyQuestion("2027-01-09");
    localStorage.setItem("repsat:v1:daily", JSON.stringify({ "2027-01-09": { questionId: question.id, answer: "987", correct: false } }));
    show("/progress");
    expect(screen.getByRole("link", { name: `${question.domain} 0% 0 of 1 right` })).toBeInTheDocument();
  });

  it("fill up as mistakes are answered right, the same on Progress, Practice and Today", () => {
    // One question missed in a test, then right three times: learned. Another was missed and stays so.
    const [question] = getBankInfo("math").questions;
    const other = getBankInfo("math").questions.find((q) => q.domain === question.domain && q !== question)!;
    saveCompletedRun({ ...validRun("m", Date.now()), runType: "math", moduleNumber: 1, submittedAnswers: { [question.id]: null, [other.id]: null } });
    addMistakes([question.id], "2027-01-01");
    const tank = () => {
      cleanup();
      show("/progress");
      return screen.getByRole("link", { name: new RegExp(`^${question.domain}`) }).getAttribute("aria-label");
    };
    expect(tank()).toBe(`${question.domain} 0% 0 of 2 right`);
    answerMistake(question.id, true, "2027-01-01");
    expect(tank()).toBe(`${question.domain} 33% 1 of 3 right`);
    answerMistake(question.id, true, "2027-01-04");
    answerMistake(question.id, true, "2027-01-11");
    expect(tank()).toBe(`${question.domain} 60% 3 of 5 right`);
    cleanup();
    show("/practice#skills");
    expect(screen.getByRole("heading", { level: 3, name: question.domain }).parentElement).toHaveTextContent("60% right");
    cleanup();
    show("/app");
    expect(region("Focus next")).toHaveTextContent("3 of 5 right");
  });
});

describe("a set's name", () => {
  it("is the same in a test, on Today and in results, also for tests saved under the old name", () => {
    expect([1, 2, 3].map((n) => getBankInfo("rw", n).title)).toEqual(["Reading & Writing · Set 1", "Reading & Writing · Set 2", "Reading & Writing · Set 3"]);
    expect([1, 2, 3].map((n) => getBankInfo("math", n).title)).toEqual(["Math · Set 1", "Math · Set 2", "Math · Set 3"]);
    show("/app");
    expect(screen.getByRole("button", { name: /Reading & Writing · Set 1/ })).toBeInTheDocument();
    cleanup();
    saveCompletedRun({ ...validRun("o1", Date.now() - 1), moduleNumber: 1, moduleTitle: "Reading & Writing Module" });
    saveCompletedRun({ ...validRun("o2", Date.now()), runType: "math", moduleNumber: 2, moduleTitle: "Math Module 2" });
    show("/progress");
    expect(within(region("Tests")).getAllByRole("link").map((link) => link.textContent)).toEqual(["Math · Set 2", "Reading & Writing · Set 1"]);
    cleanup();
    show("/app");
    expect(region("Last test")).toHaveTextContent("Math · Set 2");
    cleanup();
    show("/review/o2");
    expect(screen.getByText(/Math · Set 2/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch to Reading & Writing · Set 2" })).toBeInTheDocument();
  });
});
