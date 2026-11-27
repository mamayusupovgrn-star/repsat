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
        <Route path="/" element={<div>Home Screen</div>} />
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
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 6" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Check Your Work" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Answered: 0")).toBeInTheDocument();
    expect(screen.getByText("Unanswered: 6")).toBeInTheDocument();
    expect(screen.getByText("Marked for Review: 1")).toBeInTheDocument();

    // Jump directly to Question 1 via tile and select an answer
    const q1Tile = screen.getByRole("button", {
      name: "Question 1, Unanswered, Marked for review",
    });
    fireEvent.click(q1Tile);

    expect(
      screen.getByRole("button", { name: "Question 1 of 6" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("radio")[1]);

    // Advance via Next to final question and click Check Your Work button
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q2
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q3
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q4
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q5
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q6
    fireEvent.click(screen.getByRole("button", { name: "Check Your Work" }));

    expect(
      screen.getByRole("heading", { level: 2, name: "Check Your Work" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Answered: 1")).toBeInTheDocument();
    expect(screen.getByText("Unanswered: 5")).toBeInTheDocument();
    expect(screen.getByText("Marked for Review: 1")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Question 1, Answered, Marked for review",
      }),
    ).toBeInTheDocument();

    // Back to Questions returns cleanly to Question 6
    fireEvent.click(screen.getByRole("button", { name: "Back to Questions" }));
    expect(
      screen.getByRole("button", { name: "Question 6 of 6" }),
    ).toBeInTheDocument();

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("shows unanswered-count confirmation on Submit Module, respects Keep Reviewing, and permanently locks upon confirming", () => {
    renderRun("/run/rw?mode=untimed", "rw");

    // Answer Q1 correctly (RW1-01 correctAnswer = B)
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 6" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));

    const dialog = screen.getByRole("dialog", { name: "Submit this module?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveTextContent(
      "You have 5 unanswered questions. Once you submit, your answers are locked and you will see your practice summary.",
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
      screen.getByRole("heading", { level: 2, name: "PRACTICE RUN COMPLETE" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1\s*\/\s*6/)).toBeInTheDocument();
    expect(screen.getByText("16.7%")).toBeInTheDocument();
    expect(
      screen.getByText("Raw practice accuracy · not an official SAT score"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Directions" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
      "href",
      "/",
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

    fireEvent.click(screen.getByRole("button", { name: "Finish Intro Run" }));

    const dialog = screen.getByRole("dialog", {
      name: "Finish the Intro Mini-Run?",
    });
    expect(dialog).toHaveTextContent(
      "This introductory run is unscored. You can still review the 4 answers on the next screen.",
    );

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Finish Intro Run" }),
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "You're ready for your next run.",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/PRACTICE RUN COMPLETE/)).toBeNull();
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
    expect(screen.getByText(/1\s*\/\s*6/)).toBeInTheDocument();

    cleanup();

    // Case 2: Expiry while on CheckYourWorkScreen with Submit ConfirmDialog open
    vi.setSystemTime(start);
    renderRun("/run/rw?mode=timed", "rw");
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 6" }));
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
      screen.getByRole("heading", { level: 2, name: "PRACTICE RUN COMPLETE" }),
    ).toBeInTheDocument();
  });
});
