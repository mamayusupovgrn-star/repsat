import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { RunPage } from "../src/pages/RunPage";
import { loadActiveRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

// The page swaps questions, screens and runs by setting state, which the router does not see, so it has
// to send the window to the top itself. jsdom has no layout, so these check the call, not a position; the
// positions were measured in a real browser. MemoryRouter has no ScrollRestoration: every call seen here
// is the page's.
const TOP = { top: 0, behavior: "instant" };

/** Changes the address while the page stays mounted; the page cannot tell this from Back or Forward */
function GoTo({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(to)}>
      Change the address
    </button>
  );
}

function renderRun(initialEntry: string, runType: "rw" | "math", goTo = "/app") {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <GoTo to={goTo} />
      <Routes>
        <Route path={`/run/${runType}`} element={<RunPage runType={runType} />} />
        <Route path="/app" element={<div>Home Screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

function openCheckYourWork() {
  fireEvent.click(screen.getByRole("button", { name: /^Question \d+ of 27$/ }));
  fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));
}

function confirmSubmit() {
  fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "Submit this module?" })).getByRole("button", {
      name: "Submit Module",
    }),
  );
}

describe("where the test page's screens open", () => {
  let scrollTo: MockInstance;

  /** A run that has just started, with the scroll of its own start set aside */
  function startRun(initialEntry: string, runType: "rw" | "math", goTo?: string) {
    const view = renderRun(initialEntry, runType, goTo);
    scrollTo.mockClear();
    return view;
  }

  beforeEach(() => {
    scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens a run that has just started at the top", () => {
    // Back onto the address of a finished test starts a new one: the router would restore the place
    // the results were left at
    renderRun("/run/math?mode=timed", "math");

    expect(screen.getByRole("button", { name: "Question 1 of 22" })).toBeInTheDocument();
    // Once for "Ready to start?", once for question 1
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("leaves the page where it is when a saved run is reopened on a question", () => {
    const firstVisit = renderRun("/run/rw?mode=untimed", "rw");
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
    firstVisit.unmount();
    scrollTo.mockClear();

    // A reload, or Back to the test: the router puts the page back where it was
    renderRun("/run/rw?mode=untimed", "rw");

    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();

    // From there on it is a screen like any other: leaving it and coming back to it both open at the top
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("leaves the page where it is when a saved run is reopened on Check Your Work", () => {
    const firstVisit = renderRun("/run/rw?mode=untimed", "rw");
    openCheckYourWork();
    firstVisit.unmount();
    scrollTo.mockClear();

    renderRun("/run/rw?mode=untimed", "rw");

    expect(screen.getByRole("heading", { level: 2, name: "Check Your Work" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("opens the new run at the top when the address changes to another set under the page", () => {
    startRun("/run/rw?mode=untimed", "rw", "/run/rw?mode=untimed&module=2");
    const firstRunId = loadActiveRun().run?.runId;
    expect(firstRunId).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Change the address" }));
    expect(screen.getByRole("heading", { name: "Ready to start?" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
    expect(loadActiveRun().run?.runId).toBe(firstRunId); // still there until the new one starts

    pressStart();
    fireEvent.click(screen.getByRole("button", { name: "Discard and start new" }));
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
    expect(loadActiveRun().run?.runId).toBeTruthy();
    expect(loadActiveRun().run?.runId).not.toBe(firstRunId);
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("opens the next and the previous question at the top", () => {
    startRun("/run/rw?mode=untimed", "rw");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Question 2 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("opens a question picked in the navigator at the top", () => {
    startRun("/run/rw?mode=untimed", "rw");

    fireEvent.click(screen.getByRole("button", { name: "Question 1 of 27" }));
    expect(scrollTo).not.toHaveBeenCalled(); // opening the navigator is not a new screen

    fireEvent.click(screen.getByRole("button", { name: "Question 5, Unanswered" }));
    expect(screen.getByRole("button", { name: "Question 5 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("opens Check Your Work at the top, and a question opened from it", () => {
    startRun("/run/rw?mode=untimed", "rw");

    openCheckYourWork();
    expect(screen.getByRole("heading", { level: 2, name: "Check Your Work" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);

    // Back to the same question: the question did not change, the screen did
    fireEvent.click(screen.getByRole("button", { name: "Back to Questions" }));
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(2);

    openCheckYourWork();
    expect(scrollTo).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("button", { name: /^Question 20, Unanswered/ }));
    expect(screen.getByRole("button", { name: "Question 20 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(4);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("stays at the Submit button when the dialog is cancelled, then opens the results at the top", () => {
    startRun("/run/rw?mode=timed", "rw");
    openCheckYourWork();
    expect(scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Submit this module?" })).getByRole("button", {
        name: "Keep Reviewing",
      }),
    );
    expect(scrollTo).toHaveBeenCalledTimes(1);

    confirmSubmit();
    expect(screen.getByRole("heading", { level: 2, name: "Practice test complete" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("opens question 1 at the top after Take this set again", () => {
    startRun("/run/rw?mode=untimed", "rw");
    openCheckYourWork();
    confirmSubmit();
    expect(scrollTo).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: /Take this set again/ }));
    expect(scrollTo).toHaveBeenCalledTimes(3);
    pressStart();
    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(4);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("stays put while the clock runs, and shows the results from the top when time runs out", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));
    startRun("/run/rw?mode=timed", "rw");

    // The page re-renders with every tick of the clock: that must not pull a reader back to the top
    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
    });
    expect(scrollTo).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(22 * 60 * 1000 + 250);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith(TOP);
  });

  it("stays put when an answer is chosen, a question is marked or Directions is opened", () => {
    startRun("/run/rw?mode=untimed", "rw");

    fireEvent.click(screen.getAllByRole("radio")[1]);
    fireEvent.click(screen.getByRole("button", { name: "Mark for Review" }));
    fireEvent.click(screen.getByRole("button", { name: "Directions" }));

    // Each of the three took effect, and none of them is a new screen
    expect(screen.getAllByRole("radio")[1]).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("button", { name: "Mark for Review" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("region", { name: "Module directions" })).toBeInTheDocument();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
