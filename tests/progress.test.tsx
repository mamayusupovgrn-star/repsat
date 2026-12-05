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
  findPreviousRun,
  loadTestDate,
  saveTestDate,
} from "../src/storage/storage-service";
import { describeChangeSinceLastRun } from "../src/components/summary/ModuleSummaryScreen";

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

  it("finds the previous run of the same module in newest-first history", () => {
    const runs = [run("r3", "rw"), run("m2", "math"), run("r1", "rw")];
    expect(findPreviousRun(runs, "r3", "rw")?.runId).toBe("r1");
    expect(findPreviousRun(runs, "r1", "rw")).toBeNull();
    expect(findPreviousRun(runs, "missing", "rw")).toBeNull();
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
