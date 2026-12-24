import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { currentPracticeTest, recordPracticeModule, startPracticeTest } from "../src/practice-test/store";
import type { TimingMode } from "../src/storage/storage-schema";
import type { SectionType } from "../src/data/schemas/question-schema";

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const show = (path = "/test") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));
const heading = (name: string | RegExp) => screen.getByRole("heading", { level: 1, name });

/** A test with its first modules handed in */
function testAfter(done: Array<[SectionType, 1 | 2]>, timing: TimingMode = "timed", now = Date.now()) {
  startPracticeTest(["rw", "math"], timing, now);
  for (const [section, stage] of done) recordPracticeModule(section, stage, {}, now);
}
const TO_BREAK: Array<[SectionType, 1 | 2]> = [["rw", 1], ["rw", 2]];

describe("before a module", () => {
  it("opens first when a full test is started from Practice", () => {
    show("/practice#test");
    press("Start test");
    expect(heading("Ready to start?")).toBeInTheDocument();
    press("Start Module 1");
    expect(screen.getByRole("region", { name: "Question 1" })).toBeInTheDocument();
  });

  it("says how many questions, how long, and which tools", () => {
    testAfter([]);
    show();
    expect(screen.getByText("Reading and Writing, Module 1")).toBeInTheDocument();
    expect(screen.getByText("The clock starts when you press Start.")).toBeInTheDocument();
    expect(screen.getByText("27 questions")).toBeInTheDocument();
    expect(screen.getByText("32 minutes")).toBeInTheDocument();
    expect(screen.getByText(/Highlights/)).toBeInTheDocument();
  });

  it("promises no clock when the test is untimed", () => {
    testAfter([], "untimed");
    show();
    expect(screen.getByText("No time limit")).toBeInTheDocument();
    expect(screen.queryByText(/clock/i)).not.toBeInTheDocument();
  });

  it("welcomes back a module that was left, and says the clock kept running", () => {
    testAfter([]);
    show();
    press("Start Module 1");
    press("Exit Test");
    press("Exit to Practice Test");
    expect(heading("Welcome back")).toBeInTheDocument();
    expect(screen.getByText("The clock kept running while you were away.")).toBeInTheDocument();
    expect(button("Resume Module 1")).toBeInTheDocument();
  });

  it("asks before it discards the test", () => {
    testAfter([]);
    show();
    press("Discard test");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Discard test" }));
    expect(currentPracticeTest()).toBeNull();
  });
});

describe("between modules", () => {
  it("says the first is over and what comes next, and waits for the student", () => {
    testAfter([["rw", 1]]);
    show();
    expect(heading("Module 1 is over")).toHaveFocus();
    expect(screen.getByText(/27 questions in 32 minutes/)).toBeInTheDocument();
    expect(button("Exit")).toBeInTheDocument();
    expect(button("Discard test")).toBeInTheDocument();
    press("Start Module 2");
    expect(screen.getByRole("region", { name: "Question 1" })).toBeInTheDocument();
  });
});

describe("the break", () => {
  it("counts down from ten minutes", () => {
    vi.useFakeTimers();
    testAfter(TO_BREAK);
    show();
    expect(heading("Take a break")).toBeInTheDocument();
    expect(screen.getByRole("timer")).toHaveTextContent("10:00");
    act(() => vi.advanceTimersByTime(19_000));
    expect(screen.getByRole("timer")).toHaveTextContent("9:41");
  });

  it("goes straight into Math when the student is ready, and does not come back", () => {
    testAfter(TO_BREAK);
    const page = show();
    press("Start Math now");
    expect(screen.getByRole("region", { name: "Question 1" })).toBeInTheDocument();
    page.unmount();
    show();
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  });

  it("moves to Math's start page by itself when the time is up, taking the focus along", () => {
    vi.useFakeTimers();
    testAfter(TO_BREAK);
    show();
    act(() => vi.advanceTimersByTime(601_000));
    expect(heading("Ready to start?")).toHaveFocus();
    expect(screen.getByText("Math, Module 1")).toBeInTheDocument();
    expect(screen.getByText("22 questions")).toBeInTheDocument();
    expect(screen.getByText(/Calculator/)).toBeInTheDocument();
  });
});
