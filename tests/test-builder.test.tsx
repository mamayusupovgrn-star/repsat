import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { sets } from "../src/data/question-index";
import { getBankInfo, savedRunBank } from "../src/data/questions";
import { getCompletedRunById, saveCompletedRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

function renderAt(path: string) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

const pick = (group: string, option: string) =>
  fireEvent.click(within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { name: option }));

const startLink = () => screen.getByRole("link", { name: /^Start test/ });

function saveBuiltRun(build: string, submittedAnswers: Record<string, string | null> = {}) {
  saveCompletedRun({
    schemaVersion: 1,
    runId: `run-${build}`,
    runType: "rw",
    moduleNumber: 1,
    build,
    moduleTitle: "Reading & Writing · Hard · Short 1",
    timingMode: "timed",
    completedAtEpochMs: Date.now(),
    elapsedSeconds: 600,
    expiredByTimer: false,
    totalQuestions: 10,
    correctCount: 6,
    accuracyPercent: 60,
    toolUsage: {
      usedNavigation: false,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 0,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    submittedAnswers,
  });
}

describe("practice test picker", () => {
  afterEach(cleanup);

  const ticket = () => screen.getByRole("region", { name: "Your test" });
  const stats = () => within(ticket()).getAllByRole("definition").map((dd) => dd.textContent);

  it("starts on a medium R&W short test and says what it holds before the clock starts", () => {
    renderAt("/practice#build");
    expect(within(ticket()).getByText("Reading & Writing · Medium · Short 1")).toBeInTheDocument();
    expect(stats().slice(0, 2)).toEqual(["10", "12"]);
    expect(startLink()).toHaveAttribute("href", "/run/rw?mode=timed&build=medium-short-1");
  });

  it("builds the link from section, length, difficulty and timing", () => {
    renderAt("/practice#build");
    pick("Section", "Math");
    pick("Length", "Module");
    pick("Difficulty", "Hard");
    expect(stats().slice(0, 2)).toEqual(["22", "35"]);
    expect(startLink()).toHaveAttribute("href", "/run/math?mode=timed&build=hard-module-1");
    pick("Timing", "Untimed");
    expect(stats()[1]).toBe("Off");
    expect(startLink()).toHaveAttribute("href", "/run/math?mode=untimed&build=hard-module-1");
  });

  it("offers the next test you haven't finished and marks the finished ones", () => {
    saveBuiltRun("hard-short-1");
    renderAt("/practice#build");
    pick("Difficulty", "Hard");
    expect(startLink()).toHaveAttribute("href", "/run/rw?mode=timed&build=hard-short-2");
    const squares = screen.getByRole("radiogroup", { name: "Hard tests: 1 of 45 finished" });
    expect(within(squares).getByRole("radio", { name: "Test 1, finished" })).toHaveAttribute("aria-checked", "false");
    expect(within(squares).getByRole("radio", { name: "Test 2" })).toHaveAttribute("aria-checked", "true");
  });

  it("lets you pick any test by number, and starts over when the kind of test changes", () => {
    renderAt("/practice#build");
    pick("Medium tests: 0 of 45 finished", "Test 4");
    expect(startLink()).toHaveAttribute("href", "/run/rw?mode=timed&build=medium-short-4");
    expect(within(ticket()).getByText("Reading & Writing · Medium · Short 4")).toBeInTheDocument();
    pick("Difficulty", "Easy");
    expect(startLink()).toHaveAttribute("href", "/run/rw?mode=timed&build=easy-short-1");
  });

  it("shows each length's size on its tile for the chosen section", () => {
    renderAt("/practice#build");
    const length = screen.getByRole("radiogroup", { name: "Length" });
    expect(within(length).getByRole("radio", { name: "Module" })).toHaveAccessibleDescription(/27 questions · 32 min/);
    pick("Section", "Math");
    expect(within(length).getByRole("radio", { name: "Short" })).toHaveAccessibleDescription(/10 questions · 16 min/);
    expect(within(length).getByRole("radio", { name: "Module" })).toHaveAccessibleDescription(/22 questions · 35 min/);
  });

  it("shows the difficulty split of the mixed sets, and how many questions each skill has", () => {
    renderAt("/practice#modules");
    expect(screen.getAllByText("8 easy · 14 medium · 5 hard").length).toBeGreaterThan(0);
    expect(screen.getAllByText("7 easy · 11 medium · 4 hard").length).toBeGreaterThan(0);
    cleanup();
    renderAt("/practice");
    expect(screen.getAllByText("148 questions").length).toBeGreaterThan(0);
  });

  it("reviews a finished test with the questions it had, also after one of them was swapped", () => {
    const had = getBankInfo("rw", null, "hard-short-1").questions.map((q) => q.id);
    const later = getBankInfo("rw", null, "hard-short-2").questions.map((q) => q.id);
    [had[3], had[6]] = [later[3], later[6]];
    // Accounts sort the saved answers by question, so the test's own order has to come from elsewhere
    saveBuiltRun("hard-short-1", Object.fromEntries([...had].sort().map((id, i) => [id, i === 9 ? null : "A"])));
    const bank = savedRunBank(getCompletedRunById("run-hard-short-1")!);
    expect(bank.questions.map((q) => q.id)).toEqual(had);
    expect(bank.title).toBe("Reading & Writing · Hard · Short 1");
  });

  it("reviews a finished module with the questions it had, also after some of them were replaced", () => {
    const now = getBankInfo("rw", 1).questions.map((q) => q.id);
    const file = sets["rw-module-1"].questions.map((q) => q.id);
    const had = file.map((id, i) => (["RW1-28", "RW1-29", "RW1-30", "RW1-31", "RW1-32"].includes(id) ? `RW1-${String(i + 1).padStart(2, "0")}` : id));
    expect(had).not.toEqual(file);
    saveBuiltRun("module", Object.fromEntries([...had].sort().map((id) => [id, "A"])));
    const record = { ...getCompletedRunById("run-module")!, build: undefined, moduleNumber: 1 as const };
    expect(savedRunBank(record).questions.map((q) => q.id).sort()).toEqual([...had].sort());
    // A module taken after the change shows the new questions
    expect(savedRunBank({ ...record, submittedAnswers: Object.fromEntries(now.map((id) => [id, "A"])) }).questions.map((q) => q.id)).toEqual(now);
  });

  it("runs a built test in the exam player, with directions that match its size", () => {
    renderAt("/run/rw?mode=timed&build=hard-short-1");
    expect(screen.getAllByText("Reading & Writing · Hard · Short 1").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Directions" }));
    const directions = screen.getByRole("region", { name: "Module directions" });
    expect(within(directions).getByText(/contains 10 original Reading & Writing questions/)).toBeInTheDocument();
    expect(within(directions).getByText(/you have 12:00 for the module/)).toBeInTheDocument();
  });
});
