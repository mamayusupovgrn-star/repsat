import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { pickModule } from "../src/practice-test/assemble";
import { type PracticeTest, startPracticeTest } from "../src/practice-test/store";
import { loadGoal, saveGoal, splitGoal } from "../src/progress/goal";
import { estimateModuleScore } from "../src/progress/sat-estimate";
import { createBackup, readBackup, restoreBackup } from "../src/storage/backup";
import { type CompletedRunRecord, GOAL_STORAGE_KEY, PRACTICE_TESTS_STORAGE_KEY, RUN_HISTORY_STORAGE_KEY } from "../src/storage/storage-schema";
import { isValidValue } from "../src/sync/keys";
import { fingerprint, reconcile } from "../src/sync/merge";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const run = (runType: "rw" | "math", correctCount: number, more: Partial<CompletedRunRecord> = {}): CompletedRunRecord => ({
  schemaVersion: 1, runId: `run-${runType}`, runType, moduleNumber: 1, moduleTitle: "Module", timingMode: "timed",
  completedAtEpochMs: new Date(2026, 11, 3, 12).getTime(), elapsedSeconds: 1500, expiredByTimer: false,
  totalQuestions: runType === "rw" ? 27 : 22, correctCount, accuracyPercent: 50, submittedAnswers: {},
  toolUsage: { usedNavigation: false, highlightsCreated: 0, crossOutsUsed: 0, questionsFlagged: 0, calculatorOpened: false, referenceSheetOpened: false, gridInEntered: false },
  ...more,
});
const rw = estimateModuleScore("rw", 20, 27).score;
const math = estimateModuleScore("math", 12, 22).score;
const now = rw + math;

const show = (path: string, runs: CompletedRunRecord[]) => {
  localStorage.setItem(RUN_HISTORY_STORAGE_KEY, JSON.stringify(runs));
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
};
const both = [run("rw", 20), run("math", 12)];
const card = () => within(screen.getByRole("region", { name: "Estimated SAT score" }));

describe("a goal for each section", () => {
  it("shares what is left evenly, and never asks a section for more than 800", () => {
    expect(splitGoal(1400, 690, 600)).toEqual({ rw: 750, math: 650 });
    expect(splitGoal(1450, 790, 600)).toEqual({ rw: 800, math: 650 });
    expect(splitGoal(1400, 500, 790)).toEqual({ rw: 600, math: 800 });
    expect(splitGoal(1600, 200, 200)).toEqual({ rw: 800, math: 800 });
  });

  it("is remembered, and anything else saved in its place is ignored", () => {
    saveGoal({ rw: 750, math: 650 });
    expect(loadGoal()).toEqual({ rw: 750, math: 650 });
    for (const bad of ["1400", "{broken", "[]", '{"rw":750}', '{"rw":750,"math":9000}', '{"rw":"750","math":650}']) {
      localStorage.setItem(GOAL_STORAGE_KEY, bad);
      expect(loadGoal()).toBeNull();
      expect(isValidValue(GOAL_STORAGE_KEY, bad)).toBe(false);
    }
  });

  it("survives a backup and a restore", () => {
    saveGoal({ rw: 750, math: 650 });
    const read = readBackup(createBackup());
    if (!read.ok) throw new Error(read.error);
    localStorage.clear();
    restoreBackup(read.backup);
    expect(loadGoal()).toEqual({ rw: 750, math: 650 });
  });

  it("stays removed when the account still holds the old one", () => {
    saveGoal({ rw: 750, math: 650 });
    const old = localStorage.getItem(GOAL_STORAGE_KEY)!;
    saveGoal(null);
    const removed = localStorage.getItem(GOAL_STORAGE_KEY)!;
    expect(loadGoal()).toBeNull();
    const base = { [GOAL_STORAGE_KEY]: fingerprint(old) };
    const merged = reconcile({ local: { [GOAL_STORAGE_KEY]: removed }, remote: { [GOAL_STORAGE_KEY]: old }, base, forced: [] });
    expect(merged[GOAL_STORAGE_KEY]).toBe(removed);
  });
});

describe("the goal on Progress", () => {
  it("is set with a slider, then shows how far away it is, in all and in each section", () => {
    show("/progress", both);
    expect(card().queryByText(/to go/)).toBeNull();
    fireEvent.click(card().getByRole("button", { name: "Set a goal" }));
    fireEvent.change(card().getByRole("slider", { name: "Goal score" }), { target: { value: "1400" } });
    // Nothing is saved until the student says so
    expect(loadGoal()).toBeNull();
    fireEvent.click(card().getByRole("button", { name: "Save goal" }));

    const goal = splitGoal(1400, rw, math);
    expect(loadGoal()).toEqual(goal);
    expect(card().queryByRole("slider")).toBeNull();
    expect(card().getByText(`Goal 1400 · ${1400 - now} points to go`)).toBeInTheDocument();
    expect(card().getByText(`Goal ${goal.rw} · ${goal.rw - rw} to go`)).toBeInTheDocument();
    expect(card().getByText(`Goal ${goal.math} · ${goal.math - math} to go`)).toBeInTheDocument();
  });

  it("can be left unchanged or removed", () => {
    saveGoal({ rw: 800, math: 700 });
    show("/progress", both);
    fireEvent.click(card().getByRole("button", { name: "Change goal" }));
    fireEvent.change(card().getByRole("slider"), { target: { value: "1600" } });
    fireEvent.click(card().getByRole("button", { name: "Cancel" }));
    expect(card().getByText(/^Goal 1500/)).toBeInTheDocument();

    fireEvent.click(card().getByRole("button", { name: "Change goal" }));
    fireEvent.click(card().getByRole("button", { name: "Remove goal" }));
    expect(loadGoal()).toBeNull();
    expect(card().getByRole("button", { name: "Set a goal" })).toBeInTheDocument();
  });

  it("says when it is reached", () => {
    saveGoal({ rw, math: math - 10 });
    show("/progress", both);
    expect(card().getByText(`Goal ${now - 10} reached`)).toBeInTheDocument();
    expect(card().getByText(`Goal ${rw} reached`)).toBeInTheDocument();
  });

  it("waits until both sections have a score", () => {
    saveGoal({ rw: 750, math: 650 });
    show("/progress", [run("math", 12)]);
    expect(screen.queryByText(/Goal|goal/)).toBeNull();
  });
});

describe("a weak topic leads to its skills", () => {
  const bank = getQuestionBank("math", 1).questions;
  const right = (q: (typeof bank)[number]) => (q.type === "mcq" ? q.correctAnswer : (q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]));
  const algebra = bank.filter((q) => q.domain === "Algebra").length;
  // Everything right but Algebra
  const answers = Object.fromEntries(
    bank.map((q) => [q.id, q.domain === "Algebra" ? null : right(q)]),
  );
  const weakRun = run("math", bank.length - algebra, { submittedAnswers: answers });

  it("from Today", () => {
    show("/app", [weakRun]);
    const topics = screen.getByRole("region", { name: "Your weakest topics" });
    expect(within(topics).getByRole("link", { name: /^Algebra/ })).toHaveAttribute("href", "/practice#algebra");
  });

  it("from the results, for the topic missed most", () => {
    show("/review/run-math", [weakRun]);
    const next = screen.getByRole("region", { name: "Practice next" });
    expect(next).toHaveTextContent(`You missed ${algebra} of ${algebra} Algebra questions, 3 of them in Linear equations in two variables.`);
    expect(within(next).getByRole("link", { name: "Practice Linear equations in two variables" })).toHaveAttribute("href", "/practice/topic/linear-equations-in-two-variables");
  });

  it("from a full practice test's results, across all its modules", () => {
    const module = (kind: "first" | "easier", runId: string) => {
      const questionIds = pickModule("math", kind, new Set());
      return { questionIds, runId, answers: Object.fromEntries(questionIds.map((id) => [id, null])), ...(kind === "easier" && { route: kind }) };
    };
    const modules = { "math-1": module("first", "f1"), "math-2": module("easier", "f2") };
    const test: PracticeTest = { id: "full", sections: ["math"], timingMode: "timed", startedAtEpochMs: 1, completedAtEpochMs: 2, modules };
    localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify([test]));
    show("/test?id=full", []);
    expect(within(screen.getByRole("region", { name: "Practice next" })).getByText(/You missed/)).toHaveTextContent(/^You missed (\d+) of \1 /);
  });

  it("opens the skills even with a full practice test under way", () => {
    startPracticeTest(["math"], "timed");
    show("/practice#algebra", []);
    expect(screen.getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "true");
    expect(document.getElementById("algebra")).toContainElement(screen.getByRole("heading", { name: "Algebra" }));
  });

  it("is not suggested when nothing was missed", () => {
    const perfect = Object.fromEntries(bank.map((q) => [q.id, right(q)]));
    show("/review/run-math", [run("math", bank.length, { submittedAnswers: perfect })]);
    expect(screen.queryByRole("region", { name: "Practice next" })).toBeNull();
  });
});
