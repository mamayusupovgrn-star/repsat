import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { ACTIVE_RUN_STORAGE_KEY } from "../src/storage/storage-schema";
import { loadActiveRun, saveCompletedRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";
import { validRun } from "./sync-helpers";

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const ready = () => screen.queryByRole("heading", { level: 1, name: "Ready to start?" });
const question = (n: number, total: number) => screen.queryByRole("button", { name: `Question ${n} of ${total}` });
function submit() {
  press(/^Question \d+ of/);
  press("Go to Check Your Work");
  press("Submit Module");
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-26T10:00:00"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

describe("the page before a module", () => {
  it("says what is coming, and starts the clock only on Start", () => {
    open("/run/math?mode=timed");
    expect(ready()).toHaveFocus();
    expect(screen.getByText("22 questions")).toBeInTheDocument();
    expect(screen.getByText("35 minutes")).toBeInTheDocument();
    expect(screen.getByText("The clock starts when you press Start.")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(10 * 60 * 1000));
    expect(loadActiveRun().run).toBeNull();

    press("Start");
    expect(screen.getByRole("main", { name: "Question 1 of 22" })).toHaveFocus();
    expect(screen.getByText("35:00")).toBeInTheDocument();
    expect(loadActiveRun().run!.startedAtEpochMs).toBe(Date.now());
  });

  it("can switch the test to untimed", () => {
    open("/run/rw?mode=timed&module=2");
    fireEvent.click(screen.getByRole("radio", { name: "Untimed" }));
    expect(screen.getByText("No time limit")).toBeInTheDocument();
    press("Start");
    expect(loadActiveRun().run).toMatchObject({ runType: "rw", moduleNumber: 2, timingMode: "untimed", deadlineEpochMs: null });
  });

  it("gives a built test's own size", () => {
    open("/run/rw?mode=timed&build=hard-short-1");
    expect(screen.getByText("10 questions")).toBeInTheDocument();
    expect(screen.getByText("12 minutes")).toBeInTheDocument();
  });

  it("stays out of the way of a test that is going on, and of the intro tour", () => {
    open("/run/rw?mode=timed");
    press("Start");
    press("Next");
    cleanup();
    open("/run/rw?mode=timed");
    expect(ready()).toBeNull();
    expect(question(2, 27)).toBeInTheDocument();
    cleanup();
    open("/run/intro");
    expect(ready()).toBeNull();
    expect(question(1, 4)).toBeInTheDocument();
  });

  it("comes back before the same set is taken again, with the timing it had", () => {
    open("/run/math?mode=timed");
    fireEvent.click(screen.getByRole("radio", { name: "Untimed" }));
    press("Start");
    press("Next");
    submit();
    press("Take this set again");
    expect(ready()).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Untimed" })).toBeChecked();
    expect(loadActiveRun().run).toBeNull();
    press("Start");
    expect(question(1, 22)).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ currentIndex: 0, attempts: {}, timingMode: "untimed" });
  });

  it("asks before it replaces another unfinished test, and can go back to that one", () => {
    open("/run/rw?mode=untimed");
    press("Start");
    press("Next");
    cleanup();

    open("/run/math?mode=timed");
    press("Start");
    const dialog = () => screen.getByRole("dialog", { name: "Replace unfinished test?" });
    expect(loadActiveRun().run).toMatchObject({ runType: "rw", currentIndex: 1 });
    fireEvent.click(within(dialog()).getByRole("button", { name: "Resume existing test" }));
    expect(question(2, 27)).toBeInTheDocument();
    cleanup();

    open("/run/math?mode=timed");
    press("Start");
    fireEvent.click(within(dialog()).getByRole("button", { name: "Discard and start new" }));
    expect(question(1, 22)).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ runType: "math" });
  });

  it("points a new student to the intro tour, until the first finished test", () => {
    open("/run/rw?mode=timed");
    press("New here? Take the intro tour");
    expect(question(1, 4)).toBeInTheDocument();
    cleanup();
    localStorage.clear();
    saveCompletedRun(validRun("done", Date.now()));
    open("/run/rw?mode=timed");
    expect(ready()).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /intro tour/ })).toBeNull();
  });

  it("keeps an unfinished test when the tour is opened from How it works, until the student says so", () => {
    open("/run/math?mode=untimed");
    press("Start");
    press("Next");
    cleanup();
    open("/about");
    fireEvent.click(screen.getByRole("link", { name: /intro tour/i }));
    expect(screen.getByRole("dialog", { name: "Replace unfinished test?" })).toBeInTheDocument();
    expect(loadActiveRun().run).toMatchObject({ runType: "math", currentIndex: 1 });
    press("Discard and start new");
    expect(question(1, 4)).toBeInTheDocument();
  });

  it("leaves without starting anything", () => {
    open("/run/rw?mode=timed");
    press("Exit");
    expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument();
    expect(loadActiveRun().run).toBeNull();
  });

  it("says once that a damaged save was reset", () => {
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, "{damaged");
    open("/run/rw?mode=timed");
    expect(screen.getByText(/We reset a corrupted browser save/)).toBeInTheDocument();
    pressStart();
    expect(question(1, 27)).toBeInTheDocument();
    expect(screen.queryByText(/We reset a corrupted browser save/)).toBeNull();
    cleanup();
    localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, "{damaged");
    open("/run/intro");
    expect(screen.getByText(/We reset a corrupted browser save/)).toBeInTheDocument();
  });
});
