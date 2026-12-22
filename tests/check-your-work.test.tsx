import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { ExamRunPage } from "../src/pages/ExamRunPage";

function renderRun(initialEntry: string, runType: "intro" | "rw" | "math") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path={`/run/${runType}`}
          element={<ExamRunPage runType={runType} />}
        />
        <Route path="/app" element={<div>Home Screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Stage 7 Check Your Work & Submission Flow", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders CheckYourWorkScreen counts/tiles, allows jumping back to edit Q1, and updates status", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRun("/run/rw?mode=untimed", "rw");

    // Flag Q1 without answering yet
    fireEvent.click(screen.getByRole("button", { name: "Mark for Review" }));

    // Open QuestionNavigator and jump to Check Your Work
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Check Your Work" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Answered: 0")).toBeInTheDocument();
    expect(screen.getByText("Unanswered: 27")).toBeInTheDocument();
    expect(screen.getByText("Marked for Review: 1")).toBeInTheDocument();

    // Jump directly to Question 1 via tile and select an answer
    const q1Tile = screen.getByRole("button", {
      name: "Question 1, Unanswered, Marked for review",
    });
    fireEvent.click(q1Tile);

    expect(
      screen.getByRole("button", { name: "Question 1 of 27" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("radio")[1]);

    // Advance via Next to final question (Q27) and click Check Your Work button
    for (let i = 0; i < 26; i += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Check Your Work" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Check Your Work" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Answered: 1")).toBeInTheDocument();
    expect(screen.getByText("Unanswered: 26")).toBeInTheDocument();
    expect(screen.getByText("Marked for Review: 1")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Question 1, Answered, Marked for review",
      }),
    ).toBeInTheDocument();

    // Back to Questions returns cleanly to Question 27
    fireEvent.click(screen.getByRole("button", { name: "Back to Questions" }));
    expect(
      screen.getByRole("button", { name: "Question 27 of 27" }),
    ).toBeInTheDocument();

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("switches the Hide timer button off once the module is submitted", () => {
    renderRun("/run/rw?mode=timed", "rw");

    const hide = screen.getByRole("button", { name: "Hide timer" });
    expect(hide).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Submit this module?" }),
      ).getByRole("button", { name: "Submit Module" }),
    );

    // The clock is frozen and the button no longer does anything, so it is switched off like Directions
    expect(screen.getByRole("button", { name: "Directions" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Hide timer" })).toBeDisabled();
  });

  it("shows unanswered-count confirmation on Submit Module, respects Keep Reviewing, and permanently locks upon confirming", () => {
    renderRun("/run/rw?mode=untimed", "rw");

    // Answer Q1 correctly (RW1-01 correctAnswer = B)
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));

    const dialog = screen.getByRole("dialog", { name: "Submit this module?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveTextContent(
      "You have 26 unanswered questions. Once you submit, your answers are locked and you will see your practice summary.",
    );

    // Cancel keeps user on Check Your Work
    fireEvent.click(within(dialog).getByRole("button", { name: "Keep Reviewing" }));
    expect(screen.queryByRole("dialog", { name: "Submit this module?" })).toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: "Check Your Work" }),
    ).toBeInTheDocument();

    // Confirm permanently locks run and shows scored handoff card
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    const confirmDialog = screen.getByRole("dialog", {
      name: "Submit this module?",
    });
    fireEvent.click(
      within(confirmDialog).getByRole("button", { name: "Submit Module" }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "PRACTICE TEST COMPLETE" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1\s*\/\s*27/)).toBeInTheDocument();
    expect(screen.getByText("3.7%")).toBeInTheDocument();
    expect(
      screen.getByText("Raw practice accuracy · not an official SAT score"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Directions" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("finishes unscored Intro Mini-Run with NO numeric score or percentage", () => {
    renderRun("/run/intro", "intro");

    // Answer Q1 (B), go to Q4 and click Check Your Work
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Check Your Work" }));

    fireEvent.click(screen.getByRole("button", { name: "Finish Intro Tour" }));

    const dialog = screen.getByRole("dialog", {
      name: "Finish the intro tour?",
    });
    expect(dialog).toHaveTextContent(
      "The intro tour is unscored. You can still review the 4 answers on the next screen.",
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Finish Intro Tour" }),
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "You're ready for a full module.",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/PRACTICE TEST COMPLETE/)).toBeNull();
    expect(
      screen.queryByText("Raw practice accuracy · not an official SAT score"),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Home" })).toBeInTheDocument();
  });

  it("auto-submits and locks cleanly on timer expiration from both Question view and Check Your Work view (closing open dialogs)", () => {
    vi.useFakeTimers();
    const start = new Date("2026-11-27T09:00:00.000Z");
    vi.setSystemTime(start);

    // Case 1: Expiry while on Question view with DirectionsPanel open
    renderRun("/run/rw?mode=timed", "rw");
    fireEvent.click(screen.getAllByRole("radio")[1]); // Answer Q1 correctly
    fireEvent.click(screen.getByRole("button", { name: "Directions" }));
    expect(
      screen.getByRole("region", { name: "Module directions" }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(32 * 60 * 1000 + 250);
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.queryByRole("region", { name: "Module directions" }),
    ).toBeNull();
    expect(screen.getByText(/1\s*\/\s*27/)).toBeInTheDocument();

    cleanup();

    // Case 2: Expiry while on CheckYourWorkScreen with Submit ConfirmDialog open
    vi.setSystemTime(start);
    renderRun("/run/rw?mode=timed", "rw");
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    expect(
      screen.getByRole("dialog", { name: "Submit this module?" }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(32 * 60 * 1000 + 250);
    });

    expect(
      screen.queryByRole("dialog", { name: "Submit this module?" }),
    ).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "PRACTICE TEST COMPLETE" }),
    ).toBeInTheDocument();
  });
});
