import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { pickModule } from "../src/practice-test/assemble";
import { type PracticeTest, practiceTestResult } from "../src/practice-test/store";
import { estimateModuleScore } from "../src/progress/sat-estimate";
import { buildScoreHistory, runScore } from "../src/progress/score-history";
import { type CompletedRunRecord, PRACTICE_TESTS_STORAGE_KEY, RUN_HISTORY_STORAGE_KEY } from "../src/storage/storage-schema";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const DAY = 864e5;
const START = new Date(2026, 11, 1, 12).getTime();

const run = (day: number, runType: "rw" | "math", correctCount: number, more: Partial<CompletedRunRecord> = {}): CompletedRunRecord => {
  const totalQuestions = runType === "rw" ? 27 : 22;
  return {
    schemaVersion: 1, runId: `run-${day}-${runType}`, runType, moduleNumber: 1,
    moduleTitle: runType === "rw" ? "Reading & Writing Module" : "Math Module",
    timingMode: "timed", completedAtEpochMs: START + day * DAY, elapsedSeconds: 1500, expiredByTimer: false,
    totalQuestions, correctCount, accuracyPercent: 50, submittedAnswers: {},
    toolUsage: { usedNavigation: false, highlightsCreated: 0, crossOutsUsed: 0, questionsFlagged: 0, calculatorOpened: false, referenceSheetOpened: false, gridInEntered: false },
    ...more,
  };
};
const rw = (right: number) => estimateModuleScore("rw", right, 27).score;
const math = (right: number) => estimateModuleScore("math", right, 22).score;

/** A finished full test with nothing answered, on the harder route in Reading and Writing */
const fullTest = (day: number): PracticeTest => {
  const module = (section: "rw" | "math", kind: "first" | "easier", runId: string) => {
    const questionIds = pickModule(section, kind, new Set());
    return { questionIds, runId, answers: Object.fromEntries(questionIds.map((id) => [id, null])), ...(kind === "easier" && { route: kind }) };
  };
  return {
    id: "full", sections: ["rw", "math"], timingMode: "timed", startedAtEpochMs: START, completedAtEpochMs: START + day * DAY,
    modules: { "rw-1": module("rw", "first", "f1"), "rw-2": module("rw", "easier", "f2"), "math-1": module("math", "first", "f3"), "math-2": module("math", "easier", "f4") },
  };
};

describe("the score history", () => {
  it("gives a run a score only when it mixes difficulties", () => {
    expect(runScore(run(0, "rw", 20))?.score).toBe(rw(20));
    expect(runScore(run(0, "rw", 9, { build: "easy-short-1", totalQuestions: 10 }))).toBeNull();
    expect(runScore(run(0, "rw", 20, { build: "pt-1" }))).toBeNull();
  });

  it("adds each new section score to the other's latest, oldest first", () => {
    const history = buildScoreHistory([run(3, "rw", 24), run(2, "math", 12), run(1, "rw", 20)], []);
    expect(history.rw.map((p) => p.score)).toEqual([rw(20), rw(24)]);
    expect(history.math.map((p) => p.score)).toEqual([math(12)]);
    expect(history.total.map((p) => p.score)).toEqual([rw(20) + math(12), rw(24) + math(12)]);
  });

  it("counts a full practice test once, and only while its modules are in the history", () => {
    const modules = ["f1", "f2", "f3", "f4"].map((runId, i) => run(2, i < 2 ? "rw" : "math", 0, { runId, build: `pt-${(i % 2) + 1}` }));
    const history = buildScoreHistory([...modules, run(1, "rw", 20)], [fullTest(2)]);
    expect(history.rw.map((p) => p.score)).toEqual([rw(20), 200]);
    expect(history.total.map((p) => p.score)).toEqual([400]);
    expect(buildScoreHistory([], [fullTest(2)]).total).toEqual([]);
  });
});

const show = (path: string, runs: CompletedRunRecord[], tests: PracticeTest[] = []) => {
  localStorage.setItem(RUN_HISTORY_STORAGE_KEY, JSON.stringify(runs));
  localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify(tests));
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
};

describe("the score on the pages", () => {
  const runs = [run(3, "rw", 24), run(2, "math", 12), run(1, "rw", 20)];

  it("Progress leads with the total, its history and both sections", () => {
    show("/progress", runs);
    const score = screen.getByRole("region", { name: "Estimated SAT score" });
    const now = rw(24) + math(12);
    expect(within(score).getByText(String(now))).toBeInTheDocument();
    expect(within(score).getByText(`+${rw(24) - rw(20)} since Dec 3`)).toBeInTheDocument();
    expect(within(score).getByText("Reading and Writing")).toBeInTheDocument();
    expect(within(score).getByText(String(math(12)))).toBeInTheDocument();

    // A plain box carries the slow swell and the rise, and the drawings stand still in them: a drawing that moves
    // itself is drawn again on every frame, which kept a slow phone busy for as long as Progress was open
    expect(score.querySelectorAll(".a-tide > .a-tide-water > .a-tide-swell > svg, .a-tide > .a-tide-water > svg")).toHaveLength(2);

    // The first and last day of the line, under it
    expect([...score.querySelectorAll(".a-tide-days span")].map((day) => day.textContent)).toEqual(["Dec 3", "Dec 4"]);

    const first = rw(20) + math(12);
    fireEvent.click(within(score).getByRole("button", { name: `Dec 3: ${first}` }));
    expect(within(score).getByText(String(first))).toBeInTheDocument();
  });

  it("Progress shows one section's score until the other has one, and nothing before any", () => {
    show("/progress", [run(1, "math", 12)]);
    expect(screen.getByRole("region", { name: "Estimated SAT Math score" })).toHaveTextContent("Finish a Reading and Writing module to see your total");
    cleanup();
    show("/progress", [run(1, "rw", 9, { build: "easy-short-1", totalQuestions: 10 })]);
    expect(screen.queryByRole("region", { name: /Estimated SAT/ })).toBeNull();
  });

  it("Today and Practice say the score, and right answers for a test without one", () => {
    show("/app", runs);
    expect(within(screen.getByRole("region", { name: "Last test" })).getByText(String(rw(24)))).toBeInTheDocument();
    cleanup();
    show("/app", [run(1, "rw", 9, { build: "easy-short-1", totalQuestions: 10 })]);
    expect(within(screen.getByRole("region", { name: "Last test" })).getByText("9/10")).toBeInTheDocument();
    cleanup();
    show("/practice#modules", runs);
    expect(screen.getByText(`Last ${rw(24)} · Best ${rw(24)}`)).toBeInTheDocument();
  });

  it("the full practice test leads with one number and its likely range", () => {
    const test = fullTest(2);
    show("/test?id=full", [], [test]);
    expect(practiceTestResult(test).total).toEqual({ score: 400, low: 400, high: 460 });
    expect(screen.getByText("400")).toBeInTheDocument();
    expect(screen.getByText("Likely 400 to 460, out of 1600")).toBeInTheDocument();
    expect(screen.queryByText(/Outstanding|Perfect/)).toBeNull();
  });
});
