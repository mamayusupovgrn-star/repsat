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
import { RunPage } from "../src/pages/RunPage";
import { pressStart } from "./press-start";

function renderRun(initialEntry: string, runType: "intro" | "rw" | "math") {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path={`/run/${runType}`}
          element={<RunPage runType={runType} />}
        />
        <Route path="/app" element={<div>Home Screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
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
    expect(screen.getByText("Not answered 27")).toBeInTheDocument();
    expect(screen.getByText("Marked 1")).toBeInTheDocument();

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
    expect(screen.getByText("Not answered 26")).toBeInTheDocument();
    expect(screen.getByText("Marked 1")).toBeInTheDocument();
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

  it("keeps the test's bottom bar, with Back and Submit in it", () => {
    renderRun("/run/rw?mode=untimed", "rw");
    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));

    const bar = within(screen.getByRole("contentinfo"));
    expect(bar.getByText("27 questions")).toBeInTheDocument();
    expect(bar.getByRole("button", { name: "Submit Module" })).toBeInTheDocument();
    fireEvent.click(bar.getByRole("button", { name: "Back to Questions" }));
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
  });

  it("says a guess is better than a blank only while something is blank, and never in the intro", () => {
    const tip = /a guess is better than a blank/;
    const toCheck = () => fireEvent.click(screen.getByRole("button", { name: "Check Your Work" }));
    renderRun("/run/rw?mode=untimed", "rw");
    for (let i = 0; i < 27; i += 1) {
      if (i < 26) fireEvent.click(screen.getAllByRole("radio")[0]);
      if (i < 26) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    }
    toCheck();
    expect(screen.getByText(tip)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Question 27, Unanswered" }));
    fireEvent.click(screen.getAllByRole("radio")[0]);
    toCheck();
    expect(screen.getByText("Not answered 0")).toBeInTheDocument();
    expect(screen.queryByText(tip)).toBeNull();
    cleanup();

    renderRun("/run/intro", "intro");
    for (let i = 0; i < 3; i += 1) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    toCheck();
    expect(screen.getByText("Not answered 4")).toBeInTheDocument();
    expect(screen.queryByText(tip)).toBeNull();
  });

  it("takes the clock and the tools away once the module is submitted", () => {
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

    // The test is over: a stopped clock and tools that do nothing have no place over the results
    expect(screen.queryByRole("button", { name: "Directions" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Hide timer" })).toBeNull();
    expect(screen.queryByRole("timer")).toBeNull();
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
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 27")).toBeInTheDocument();
    expect(screen.getByText("3.7%")).toBeInTheDocument();
    expect(
      screen.getByText("Estimated SAT Reading and Writing score"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Directions" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Today" })).toHaveAttribute(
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
    expect(screen.queryByText(/Practice test complete/)).toBeNull();
    expect(
      screen.queryByText(/Estimated SAT/),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Today" })).toBeInTheDocument();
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
    expect(screen.getByText("1 of 27")).toBeInTheDocument();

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
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
  });
});
