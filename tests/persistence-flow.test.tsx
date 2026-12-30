import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import {
  ACTIVE_RUN_STORAGE_KEY,
  RUN_HISTORY_STORAGE_KEY,
} from "../src/storage/storage-schema";
import { saveActiveRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

function renderApp(initialEntry: string) {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

describe("Stage 9 LocalStorage Persistence, Recovery & Saved Review", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("auto-saves R&W untimed run progress and restores question index, answer, and flag across reload", () => {
    const firstMount = renderApp("/run/rw?mode=untimed");

    // Answer Q1 (B), Flag Q1, advance to Q2
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Mark for Review" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();

    firstMount.unmount();

    // Remount same route -> restores Q2, and navigating Back restores Q1 answer + flag
    renderApp("/run/rw?mode=untimed");
    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getAllByRole("radio")[1]).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "Mark for Review" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("auto-submits expired timed runs upon reopening past deadline without restarting the clock", () => {
    vi.useFakeTimers();
    const now = new Date("2026-11-27T10:00:00.000Z").getTime();
    vi.setSystemTime(now);

    saveActiveRun({
      schemaVersion: 1,
      runId: "expired-rw-run",
      runType: "rw",
      timingMode: "timed",
      startedAtEpochMs: now - 1_980_000,
      deadlineEpochMs: now - 60_000, // expired 60s ago
      timerHidden: false,
      fiveMinAlertShown: true,
      currentIndex: 0,
      view: "question",
      attempts: {
        "RW1-01": {
          answer: "B",
          flagged: false,
          crossedOutChoices: [],
          crossOutUndoStack: [],
        },
      },
      highlights: {},
      dismissedHints: [],
      tipsSkipped: false,
      toolUsage: {
        usedNavigation: false,
        highlightsCreated: 0,
        crossOutsUsed: 0,
        questionsFlagged: 0,
        calculatorOpened: false,
        referenceSheetOpened: false,
        gridInEntered: false,
      },
      lastSavedAtEpochMs: now - 120_000,
    });

    renderApp("/run/rw?mode=timed");

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(RUN_HISTORY_STORAGE_KEY)).not.toBeNull();
  });

  it("displays ResumeRunBanner on / and intercepts module starts with Replace unfinished run? ConfirmDialog", () => {
    const start = Date.now();
    saveActiveRun({
      schemaVersion: 1,
      runId: "active-rw-home",
      runType: "rw",
      timingMode: "untimed",
      startedAtEpochMs: start,
      deadlineEpochMs: null,
      timerHidden: false,
      fiveMinAlertShown: false,
      currentIndex: 2,
      view: "question",
      attempts: {},
      highlights: {},
      dismissedHints: [],
      tipsSkipped: false,
      toolUsage: {
        usedNavigation: true,
        highlightsCreated: 0,
        crossOutsUsed: 0,
        questionsFlagged: 0,
        calculatorOpened: false,
        referenceSheetOpened: false,
        gridInEntered: false,
      },
      lastSavedAtEpochMs: start,
    });

    renderApp("/practice#modules");

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "You have an unfinished practice test.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resume" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard" })).toBeInTheDocument();

    // Starting a Math set while unfinished run exists triggers conflict dialog
    fireEvent.click(screen.getByRole("link", { name: "Start Math Set 1" }));

    const dialog = screen.getByRole("dialog", {
      name: "Replace unfinished test?",
    });
    expect(dialog).toHaveTextContent(
      "Starting a new test will discard your unfinished Reading & Writing · Set 1 progress.",
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Discard and start new" }),
    );
    // Asked once: the page before the module has nothing left to replace
    pressStart();

    expect(
      screen.getByRole("heading", { level: 1, name: "Math · Set 1" }),
    ).toBeInTheDocument();
  });

  it("saves completed Math module to Recent Runs on /progress, opens /review/:runId with modal, and clears history cleanly", () => {
    const mathMount = renderApp("/run/math?mode=untimed");

    // Answer M1-01 correctly (B) and submit
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 22" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Submit this module?" }),
      ).getByRole("button", { name: "Submit Module" }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();

    mathMount.unmount();

    // Navigate to /progress -> Recent Runs shows saved Math module
    renderApp("/progress");
    expect(
      screen.getByRole("heading", { level: 2, name: "Tests" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Saved only in this browser on this device."),
    ).toBeInTheDocument();
    const recent = screen.getByRole("heading", { level: 2, name: "Tests" }).closest("section")!;
    expect(within(recent).getByRole("listitem")).toHaveTextContent("1 of 22 right");

    // Click Review -> opens /review/:runId with full ModuleSummaryScreen + its answer review
    fireEvent.click(screen.getByRole("link", { name: /^Review / }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Saved Test Review" }),
    ).toBeInTheDocument();
    // One line says both that it is finished and when, so the score and the way into the mistakes start higher
    const when = screen.getByRole("heading", { level: 2, name: /^Completed [A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2}/ });
    expect(screen.queryByRole("heading", { name: "Practice test complete" })).toBeNull();
    expect(screen.getAllByText(/^Completed /)).toHaveLength(1);
    expect(within(when.closest("section")!).getByText("Estimated SAT Math score")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Question 1, / }));
    expect(
      screen.getByRole("dialog", { name: "Question 1 of 22" }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Question 1 of 22" }),
      ).getByRole("button", { name: "Close" }),
    );

    // Return to Progress and Clear History
    fireEvent.click(screen.getAllByRole("link", { name: /Back to Progress/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Clear History" }));
    const clearDialog = screen.getByRole("dialog", {
      name: "Clear all recent tests?",
    });
    fireEvent.click(
      within(clearDialog).getByRole("button", { name: "Clear History" }),
    );

    expect(screen.getByText(/No tests yet/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Review / })).toBeNull();
  });

  it("excludes completed Intro Mini-Runs from Recent Runs history", () => {
    const introMount = renderApp("/run/intro");
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 4" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Finish Intro Tour" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Finish the intro tour?" }),
      ).getByRole("button", { name: "Finish Intro Tour" }),
    );

    expect(window.localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();
    introMount.unmount();

    renderApp("/progress");
    expect(screen.getByText(/No tests yet/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Review / })).toBeNull();
  });

  it("persists, resumes, and reviews Set 2 R&W and Set 3 Math runs with exact set headings", () => {
    const rw2Mount = renderApp("/run/rw?mode=untimed&module=2");
    expect(
      screen.getByRole("heading", { level: 1, name: "Reading & Writing · Set 2" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    rw2Mount.unmount();

    renderApp("/practice");
    expect(screen.getByText("Reading & Writing · Set 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Reading & Writing · Set 2" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();

    // Start fresh Set 3 Math run, answer M3-01 (C), submit, and inspect Saved Run Review
    cleanup();
    const math3Mount = renderApp("/run/math?mode=untimed&module=3");
    fireEvent.click(screen.getByRole("button", { name: "Discard and start new" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Math · Set 3" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("radio")[2]);
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 22" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Submit this module?" }),
      ).getByRole("button", { name: "Submit Module" }),
    );

    math3Mount.unmount();

    renderApp("/progress");
    expect(screen.getByText(/Math · Set 3/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("link", { name: /^Review / })[0]);
    expect(
      screen.getByRole("heading", { level: 1, name: "Saved Test Review" }),
    ).toBeInTheDocument();
  });
});
