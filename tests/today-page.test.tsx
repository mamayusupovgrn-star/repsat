import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { greetingFor, suggestSection } from "../src/progress/today";
import { RUN_HISTORY_STORAGE_KEY, type CompletedRunRecord } from "../src/storage/storage-schema";
import { addMistakes } from "../src/progress/mistakes";
import { saveDailyAttempt } from "../src/progress/daily";
import { toIsoDay } from "../src/progress/dates";
import { saveCompletedRun } from "../src/storage/storage-service";
import { validRun } from "./sync-helpers";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const run = (runType: "rw" | "math", completedAtEpochMs: number) =>
  ({ runType, completedAtEpochMs }) as CompletedRunRecord;

describe("Today helpers", () => {
  it("greets by the hour", () => {
    expect(greetingFor(new Date(2027, 0, 1, 9))).toBe("Good morning");
    expect(greetingFor(new Date(2027, 0, 1, 12))).toBe("Good afternoon");
    expect(greetingFor(new Date(2027, 0, 1, 18))).toBe("Good evening");
  });

  it("suggests the section practised least this week", () => {
    const now = new Date(2027, 0, 10, 12);
    expect(suggestSection([], now)).toBe("rw");
    expect(suggestSection([run("rw", now.getTime() - 86_400_000)], now)).toBe("math");
    const ago = (days: number) => now.getTime() - days * 86_400_000;
    // a run older than 7 days does not count
    expect(suggestSection([run("math", ago(1)), run("rw", ago(8)), run("rw", ago(9))], now)).toBe("rw");
    // as many of each: the one taken longer ago
    expect(suggestSection([run("rw", ago(1)), run("math", ago(6))], now)).toBe("math");
    expect(suggestSection([run("math", ago(1)), run("rw", ago(6))], now)).toBe("rw");
  });
});

describe("Today page", () => {
  it("greets the student and links the daily question", () => {
    renderAt("/app");
    expect(screen.getByRole("heading", { level: 1, name: /Good (morning|afternoon|evening)/ })).toBeInTheDocument();
    expect(within(screen.getByRole("main")).getByRole("link", { name: /^Daily question/ })).toHaveAttribute("href", "/daily");
    expect(screen.queryByText("No mistakes due")).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "When is your SAT?" })).toBeInTheDocument();
  });

  it("has one button, for the next thing to do", () => {
    renderAt("/app");
    const box = within(screen.getByRole("region", { name: "Today's practice" }));
    expect(box.getByRole("link", { name: "Start Daily question" })).toHaveAttribute("href", "/daily");
    expect(box.getAllByRole("listitem").map((item) => item.getAttribute("aria-current"))).toEqual(["step", null, null]);
    expect(box.getByRole("button", { name: /Reading & Writing · Set 1/ })).toBeInTheDocument();
  });

  it("counts only real tasks, and counts one more after the daily question", () => {
    // Nothing is due yet, so there are 28 questions and 10 words to do, and none is done for you
    renderAt("/app");
    expect(screen.getByText("0 of 38 done")).toBeInTheDocument();
    cleanup();

    saveDailyAttempt(toIsoDay(new Date()), { questionId: "RW1-01", answer: "A", correct: true });
    renderAt("/app");
    expect(screen.getByText("1 of 38 done")).toBeInTheDocument();
  });

  it("tells a new student nothing untrue, and offers the intro tour until their first test", () => {
    // A Thursday: two days before is in the same week
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2027, 0, 14, 12));
    renderAt("/app");
    expect(screen.getByRole("region", { name: "Today's practice" })).not.toHaveTextContent("(done)");
    expect(screen.queryByText(/Time for more/)).toBeNull();
    expect(screen.getByRole("button", { name: "intro tour" }).parentElement).toHaveTextContent("New to the test? Take the intro tour, 3 to 5 minutes.");
    cleanup();

    // A Math module this week and no Reading and Writing
    saveCompletedRun({ ...validRun("a", Date.now() - 2 * 86_400_000), runType: "math", moduleNumber: 1 });
    renderAt("/app");
    expect(screen.getByRole("button", { name: /^Reading & Writing · Set 1/ })).toBeInTheDocument();
    expect(screen.queryByText(/intro tour/)).toBeNull();
  });

  it("shows the weak-topic empty state with no history", () => {
    renderAt("/app");
    expect(screen.getByText("Practice a skill or finish a module to see your weak spots")).toBeInTheDocument();
  });
});

describe("Today page edge cases", () => {
  it("still shows the reset notice when the saved history was corrupted", () => {
    localStorage.setItem(RUN_HISTORY_STORAGE_KEY, "{broken");
    renderAt("/app");
    expect(screen.getByText(/We reset a corrupted browser save/)).toBeInTheDocument();
  });

  it("does not count queued mistakes whose question left the bank", () => {
    addMistakes(["NOT-IN-BANK"], toIsoDay(new Date()));
    renderAt("/app");
    expect(screen.queryByRole("link", { name: /^Mistakes ?1 question/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mistakes" })).toBeInTheDocument();
  });
});
