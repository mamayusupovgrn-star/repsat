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

function renderRun(initialEntry: string) {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/run/intro"
          element={<RunPage runType="intro" />}
        />
        <Route
          path="/run/rw"
          element={<RunPage runType="rw" />}
        />
        <Route
          path="/run/math"
          element={<RunPage runType="math" />}
        />
        <Route path="/app" element={<div>Home Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

describe("Stage 8 Completion, Summary & answer review", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders ModuleSummaryScreen with score, pacing, Tools used, the map of answers, its review, and Take this set again", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));

    renderRun("/run/rw?mode=untimed");

    // Q1: Correct (B), mark for review
    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Mark for Review" }));

    // Q2: Incorrect (B — correctAnswer for RW1-07 is A), cross out A first
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Cross-Out Mode" }));
    fireEvent.click(screen.getByRole("button", { name: "Cross out choice A" }));
    fireEvent.click(screen.getAllByRole("radio")[1]);

    // Q3..Q27 left unanswered; jump to Check Your Work and submit after 90 seconds
    act(() => {
      vi.advanceTimersByTime(90_000);
    });
    fireEvent.click(screen.getByRole("button", { name: "Question 2 of 27" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Go to Check Your Work" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Submit this module?" }),
      ).getByRole("button", { name: "Submit Module" }),
    );

    // 1. Score Hero, Pacing, Disclaimer, LegalDisclaimer
    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 27")).toBeInTheDocument();
    expect(screen.getByText("3.7%")).toBeInTheDocument();
    expect(
      screen.getByText("Estimated SAT Reading and Writing score"),
    ).toBeInTheDocument();
    expect(screen.getByText("Time spent")).toBeInTheDocument();
    expect(screen.getByText("1 min 30 sec")).toBeInTheDocument();
    // The time of each question says more than an average
    expect(screen.queryByText("Average per question")).toBeNull();
    expect(screen.getByRole("button", { name: "Time" })).toBeInTheDocument();
    expect(
      screen.getByRole("complementary", {
        name: "Trademark and companion notice",
      }),
    ).toBeInTheDocument();

    // 2. Tools used (secondary recap)
    expect(
      screen.getByRole("heading", { level: 3, name: "Tools used" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Cross-outs:/i).parentElement).toHaveTextContent(
      "Cross-outs: 1",
    );
    expect(
      screen.getByText(/Flagged questions:/i).parentElement,
    ).toHaveTextContent("Flagged questions: 1");

    // 3. The map of answers
    const map = screen.getByRole("list", { name: "Your answers" });
    expect(within(map).getAllByRole("button")).toHaveLength(27);
    expect(
      within(map).getByRole("button", { name: "Question 1, Correct, Marked for review" }),
    ).toBeInTheDocument();
    expect(within(map).getAllByRole("button", { name: /, Skipped$/ })).toHaveLength(25);

    // The test is over: its bar with the stopped clock is gone, and closing goes home
    expect(screen.queryByRole("button", { name: "Exit Test" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Directions" })).toBeNull();
    expect(
      screen.getByRole("heading", { level: 1, name: "Reading & Writing · Set 1" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close results" })).toBeInTheDocument();

    // 4. Open Question 2, go on to Question 3, close with Escape, and the focus is back on the map
    const question2 = within(map).getByRole("button", { name: "Question 2, Incorrect" });
    fireEvent.click(question2);

    const reviewDialog = screen.getByRole("dialog", {
      name: "Question 2 of 27",
    });
    expect(reviewDialog).toHaveAttribute("aria-modal", "true");
    expect(within(reviewDialog).getByText("Why A is right")).toBeInTheDocument();
    expect(within(reviewDialog).getByText("Your answer")).toBeInTheDocument();
    expect(
      within(reviewDialog).getByText("Correct answer"),
    ).toBeInTheDocument();

    fireEvent.click(within(reviewDialog).getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("dialog", { name: "Question 3 of 27" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "Question 3 of 27" }),
    ).toBeNull();
    expect(document.activeElement).toBe(question2);

    // 5. Clicking "Take this set again" resets cleanly to Question 1 with cleared answers
    fireEvent.click(screen.getByRole("button", { name: /Take this set again/ }));
    pressStart();
    expect(
      screen.getByRole("button", { name: "Question 1 of 27" }),
    ).toBeInTheDocument();
    screen.getAllByRole("radio").forEach((radio) => {
      expect(radio).toHaveAttribute("aria-checked", "false");
      expect(radio).toBeEnabled();
    });
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders MiniRunCompleteScreen with accurate tool checklist, zero score/percentage, Review the 4 Answers modal, and module links", () => {
    renderRun("/run/intro");

    // Q1: Use Cross-Out Mode on Choice A
    fireEvent.click(screen.getByRole("button", { name: "Cross-Out Mode" }));
    fireEvent.click(screen.getByRole("button", { name: "Cross out choice A" }));

    // Navigate forward via Next to Q4 (Math Grid-In) and enter 3/4 (leave Calculator unopened!)
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q2
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q3
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Q4
    fireEvent.change(screen.getByLabelText("Your Answer"), {
      target: { value: "3/4" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Check Your Work" }));
    fireEvent.click(screen.getByRole("button", { name: "Finish Intro Tour" }));
    fireEvent.click(
      within(
        screen.getByRole("dialog", { name: "Finish the intro tour?" }),
      ).getByRole("button", { name: "Finish Intro Tour" }),
    );

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "You're ready for a full module.",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/\/\s*4/)).toBeNull();

    // Verify tried vs not tried tool checklist items scoped to the tool checklist
    const checklist = screen.getByRole("list");
    const navRow = within(checklist).getByText("Navigation").closest("li")!;
    const crossOutRow = within(checklist).getByText("Cross-out").closest("li")!;
    const gridInRow = within(checklist)
      .getByText("Grid-in input")
      .closest("li")!;
    const calcRow = within(checklist).getByText("Calculator").closest("li")!;
    const hlRow = within(checklist).getByText("Highlights").closest("li")!;
    const flagRow = within(checklist)
      .getByText("Mark for Review")
      .closest("li")!;

    expect(within(navRow).getByText("Tried")).toBeInTheDocument();
    expect(within(crossOutRow).getByText("Tried")).toBeInTheDocument();
    expect(within(gridInRow).getByText("Tried")).toBeInTheDocument();
    expect(within(calcRow).getByText("Not tried yet")).toBeInTheDocument();
    expect(within(hlRow).getByText("Not tried yet")).toBeInTheDocument();
    expect(within(flagRow).getByText("Not tried yet")).toBeInTheDocument();

    // Expand Review the 4 Answers & open Question 4 grid-in review modal
    fireEvent.click(
      screen.getByRole("button", { name: "Review the 4 Answers" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Review Question 4" }),
    );

    const modal = screen.getByRole("dialog", { name: "Question 4 of 4" });
    expect(within(modal).getByText("3/4")).toBeInTheDocument();
    expect(within(modal).getByText("3/4 (or 0.75)")).toBeInTheDocument();
    expect(within(modal).getByText("How to solve it")).toBeInTheDocument();
    // The intro is not graded: no verdict, and no mistakes to switch to
    expect(within(modal).queryByText("Correct")).toBeNull();
    expect(within(modal).queryByRole("group", { name: "Questions to review" })).toBeNull();
    fireEvent.click(within(modal).getByRole("button", { name: "Close" }));

    expect(
      screen.getByRole("link", { name: "Start Reading & Writing Module" }),
    ).toHaveAttribute("href", "/run/rw?mode=timed");
    expect(
      screen.getByRole("link", { name: "Start Math Module" }),
    ).toHaveAttribute("href", "/run/math?mode=timed");
    expect(screen.getByRole("link", { name: "Back to Today" })).toHaveAttribute(
      "href",
      "/app",
    );
  });

  it("auto-submits Math timed module past 35:00 straight to ModuleSummaryScreen with expiration alert", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));

    renderRun("/run/math?mode=timed");

    // Open Calculator once & navigate to M1-08 (Question 3, grid-in)
    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    for (let n = 0; n < 2; n++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.change(screen.getByLabelText("Your Answer"), {
      target: { value: "14" },
    });

    act(() => {
      vi.advanceTimersByTime(35 * 60 * 1000 + 250);
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 22")).toBeInTheDocument();
    expect(screen.getByText("4.5%")).toBeInTheDocument();
    expect(screen.getByText(/Calculator:/i).parentElement).toHaveTextContent(
      "Calculator: Opened",
    );
    expect(
      screen.getByText(/Reference Sheet:/i).parentElement,
    ).toHaveTextContent("Reference Sheet: Not used");
  });
});
