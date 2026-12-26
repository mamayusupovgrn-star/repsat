import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { RunPage } from "../src/pages/RunPage";
import type { ActiveRunState } from "../src/storage/storage-schema";
import { clearActiveRun, loadActiveRun, saveActiveRun, saveCompletedRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

const KEY = "repsat:v1:active-run";

function openTest(at = "/run/rw?mode=timed") {
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/run/rw" element={<RunPage runType="rw" />} />
        <Route path="/review/:runId" element={<p>The saved results</p>} />
        <Route path="/practice" element={<p>The practice page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
}

const saved = () => loadActiveRun().run!;
const answers = () => Object.values(saved().attempts).map((attempt) => attempt.answer);
const answered = (answer: string) => ({ answer, flagged: false, crossedOutChoices: [], crossOutUndoStack: [] });
const pick = (choice: number) => fireEvent.click(screen.getAllByRole("radio")[choice]);
const next = () => fireEvent.click(screen.getByRole("button", { name: "Next" }));

/** What this tab hears when another one writes */
const tell = () => act(() => void window.dispatchEvent(new StorageEvent("storage", { key: KEY })));

/** The other tab writes past this one: straight to the storage, as another copy of the site would */
function otherTabSaves(change: (run: ActiveRunState) => ActiveRunState) {
  const raw = JSON.parse(window.localStorage.getItem(KEY)!) as ActiveRunState;
  window.localStorage.setItem(KEY, JSON.stringify(change(raw)));
}

describe("one test open in two tabs", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("keeps the answers given in the other tab when this one is used again", () => {
    openTest();
    pick(0);
    otherTabSaves((run) => ({ ...run, currentIndex: 5, attempts: { ...run.attempts, other1: answered("B"), other2: answered("C") } }));
    tell();

    // This tab stays on its own question
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toBeInTheDocument();
    next();
    pick(3);

    expect(answers().sort()).toEqual(["A", "B", "C", "D"]);
  });

  it("does not write back what it was just told, which would undo a newer answer", () => {
    openTest();
    pick(0);
    otherTabSaves((run) => ({ ...run, attempts: { ...run.attempts, other1: answered("B") } }));
    const write = vi.spyOn(Storage.prototype, "setItem");
    tell();

    expect(write.mock.calls.filter(([key]) => key === KEY)).toEqual([]);
    write.mockRestore();
  });

  it("catches up when it comes back to the front, if it was asleep while the other tab saved", () => {
    openTest();
    pick(0);
    otherTabSaves((run) => ({ ...run, attempts: { ...run.attempts, other1: answered("B") } }));
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    next();
    pick(3);

    expect(answers().sort()).toEqual(["A", "B", "D"]);
  });

  it("keeps the time spent on questions in the other tab", () => {
    openTest();
    otherTabSaves((run) => ({ ...run, questionSeconds: { ...run.questionSeconds, other1: 40 } }));
    tell();
    next();

    expect(saved().questionSeconds!.other1).toBe(40);
  });

  it("opens the results when the test was handed in from the other tab, and does not save it again", async () => {
    openTest();
    pick(0);
    const run = saved();
    saveCompletedRun({
      schemaVersion: 1,
      runId: run.runId,
      runType: "rw",
      moduleNumber: 1,
      moduleTitle: "Reading and Writing",
      timingMode: "timed",
      completedAtEpochMs: Date.now(),
      elapsedSeconds: 60,
      expiredByTimer: false,
      totalQuestions: 27,
      correctCount: 1,
      accuracyPercent: 3.7,
      toolUsage: run.toolUsage,
      submittedAnswers: {},
      flaggedQuestionIds: [],
    });
    window.localStorage.removeItem(KEY);
    tell();
    await act(() => vi.advanceTimersByTimeAsync(1000));

    expect(screen.getByText("The saved results")).toBeInTheDocument();
    expect(loadActiveRun().run).toBeNull();
  });

  it("makes way for another test started in the other tab", async () => {
    openTest();
    otherTabSaves((run) => ({ ...run, runId: "run-other", moduleNumber: 2 }));
    tell();
    await act(() => vi.advanceTimersByTimeAsync(1000));

    expect(screen.getByText("The practice page")).toBeInTheDocument();
    expect(saved().runId).toBe("run-other");
  });

  it("is not disturbed by its own saves or by handing the test in", () => {
    openTest();
    pick(0);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(screen.getByRole("main", { name: "Results" })).toBeInTheDocument();
  });

  it("knows its own save from another tab's", () => {
    openTest();
    const run = saved();
    clearActiveRun();
    saveActiveRun(run);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));

    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toBeInTheDocument();
  });
});
