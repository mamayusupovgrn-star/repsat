import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import {
  TEST_DATE_STORAGE_KEY,
  type CompletedRunRecord,
} from "../src/storage/storage-schema";
import {
  daysUntilTestDate,
  findEarlierRuns,
  loadTestDate,
  saveTestDate,
} from "../src/storage/storage-service";
import {
  describeChangeSinceLastRun,
  isNewPersonalBest,
} from "../src/components/summary/ModuleSummaryScreen";
import { buildModuleTrends } from "../src/components/home/RecentRunsList";

function run(runId: string, runType: CompletedRunRecord["runType"]) {
  return { runId, runType } as CompletedRunRecord;
}

describe("Test-day countdown and since-last-run", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it("counts whole local calendar days to the test date", () => {
    const now = new Date(2026, 11, 5, 23, 30);
    expect(daysUntilTestDate("2026-12-05", now)).toBe(0);
    expect(daysUntilTestDate("2026-12-06", now)).toBe(1);
    expect(daysUntilTestDate("2027-03-13", now)).toBe(98);
    expect(daysUntilTestDate("2026-12-04", now)).toBe(-1);
  });

  it("stores only well-formed test dates", () => {
    saveTestDate("12/06/2026");
    expect(loadTestDate()).toBeNull();
    saveTestDate("2027-03-13");
    expect(loadTestDate()).toBe("2027-03-13");
    window.localStorage.setItem(TEST_DATE_STORAGE_KEY, "garbage");
    expect(loadTestDate()).toBeNull();
  });

  it("finds earlier runs of the same module in newest-first history", () => {
    const runs = [run("r3", "rw"), run("m2", "math"), run("r2", "rw"), run("r1", "rw")];
    expect(findEarlierRuns(runs, "r3", "rw").map((r) => r.runId)).toEqual(["r2", "r1"]);
    expect(findEarlierRuns(runs, "r1", "rw")).toEqual([]);
    expect(findEarlierRuns(runs, "missing", "rw")).toEqual([]);
  });

  it("describes the change since the last run", () => {
    expect(
      describeChangeSinceLastRun(
        { correctCount: 21, elapsedSeconds: 1700 },
        { correctCount: 18, elapsedSeconds: 1830 },
      ),
    ).toBe("+3 correct · 2 min 10 sec faster");
    expect(
      describeChangeSinceLastRun(
        { correctCount: 17, elapsedSeconds: 1900 },
        { correctCount: 17, elapsedSeconds: 1900 },
      ),
    ).toBe("Same score · same time");
    expect(
      describeChangeSinceLastRun(
        { correctCount: 15, elapsedSeconds: 1905 },
        { correctCount: 17, elapsedSeconds: 1900 },
      ),
    ).toBe("−2 correct · 0 min 05 sec slower");
  });

  it("calls a new personal best only when it beats every earlier run", () => {
    const run = (correctCount: number | null) => ({ correctCount, elapsedSeconds: 1000 });
    expect(isNewPersonalBest(run(21), [run(18), run(20)])).toBe(true);
    expect(isNewPersonalBest(run(20), [run(18), run(20)])).toBe(false);
    expect(isNewPersonalBest(run(21), [])).toBe(false);
    expect(isNewPersonalBest(run(null), [run(3)])).toBe(false);
  });

  it("builds an oldest-first score trend per module with two or more runs", () => {
    const rec = (runType: "rw" | "math", correctCount: number) =>
      ({
        runType,
        correctCount,
        totalQuestions: runType === "rw" ? 27 : 22,
        moduleTitle: runType === "rw" ? "Reading & Writing Module" : "Math Module",
      }) as CompletedRunRecord;
    // history is newest first
    const trends = buildModuleTrends([rec("rw", 21), rec("math", 15), rec("rw", 19), rec("rw", 17)]);
    expect(trends).toEqual([
      { runType: "rw", label: "Reading & Writing", totalQuestions: 27, values: [17, 19, 21] },
    ]);
  });

  it("lets a student set their SAT date and shows the countdown", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const iso = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, "0"),
      String(tomorrow.getDate()).padStart(2, "0"),
    ].join("-");

    fireEvent.change(screen.getByLabelText("When is your SAT?"), {
      target: { value: iso },
    });

    expect(screen.getByText(/day to your SAT/)).toBeInTheDocument();
    expect(window.localStorage.getItem(TEST_DATE_STORAGE_KEY)).toBe(iso);

    fireEvent.click(screen.getByRole("button", { name: "Change date" }));
    expect(screen.getByLabelText("When is your SAT?")).toHaveValue(iso);
  });
});
