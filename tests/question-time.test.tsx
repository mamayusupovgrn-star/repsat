import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getQuestionBank } from "../src/data/questions";
import { timeLevel, timeSentence } from "../src/engine/question-time";
import { RunPage } from "../src/pages/RunPage";
import { SavedRunReviewPage } from "../src/pages/SavedRunReviewPage";
import { isValidCompletedRunRecord, loadActiveRun, loadRunHistory, saveActiveRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const wait = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000));
const ids = getQuestionBank("rw").questions.map((question) => question.id);

function open(address: string) {
  const view = render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/run/rw" element={<RunPage runType="rw" />} />
        <Route path="/run/intro" element={<RunPage runType="intro" />} />
        <Route path="/review/:runId" element={<SavedRunReviewPage />} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

function setVisible(state: "visible" | "hidden") {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
}

function submit(total = 27) {
  press(new RegExp(`^Question \\d+ of ${total}$`));
  press("Go to Check Your Work");
  press(/Submit Module|Finish Intro Tour/);
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Submit Module|Finish Intro Tour/ }));
}

const saved = () => loadRunHistory().runs[0].questionSeconds!;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-24T10:00:00"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("measuring the time on each question", () => {
  it("adds up every visit to a question, and leaves out Check Your Work", () => {
    open("/run/rw?mode=timed");
    wait(40);
    press("Next");
    wait(100);
    press("Back");
    wait(5);
    press("Question 1 of 27");
    press("Go to Check Your Work");
    wait(60);
    press("Submit Module");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Submit Module" }));
    expect(saved()[ids[0]]).toBe(45);
    expect(saved()[ids[1]]).toBe(100);
    expect(saved()[ids[2]]).toBe(0);
    expect(isValidCompletedRunRecord(loadRunHistory().runs[0])).toBe(true);
  });

  it("does not count the time the page is hidden", () => {
    open("/run/rw?mode=untimed");
    wait(10);
    setVisible("hidden");
    wait(3600);
    setVisible("visible");
    wait(20);
    submit();
    expect(saved()[ids[0]]).toBe(30);
  });

  it("keeps the time through a closed page, without the time it was closed", () => {
    open("/run/rw?mode=timed");
    wait(50);
    act(() => void window.dispatchEvent(new Event("pagehide")));
    cleanup();
    wait(300);
    open("/run/rw?mode=timed");
    wait(7);
    submit();
    expect(saved()[ids[0]]).toBe(57);
  });

  it("stops at the end of the module, even when the computer slept past it", () => {
    open("/run/rw?mode=timed");
    vi.setSystemTime(new Date("2026-12-24T18:00:00"));
    wait(1);
    expect(saved()[ids[0]]).toBe(1920);
  });

  it("starts from nothing when the module is taken again", () => {
    open("/run/rw?mode=timed");
    wait(90);
    submit();
    press(/Take this set again/);
    wait(45); // reading the page before the test is not test time
    pressStart();
    wait(12);
    submit();
    expect(saved()[ids[0]]).toBe(12);
  });

  it("shows no times for a test begun before times were measured", () => {
    open("/run/rw?mode=timed");
    wait(30);
    cleanup();
    const { questionSeconds: _old, ...before } = loadActiveRun().run!;
    saveActiveRun(before);
    open("/run/rw?mode=timed");
    wait(30);
    submit();
    expect(saved()).toBeUndefined();
    expect(screen.queryByRole("group", { name: "What the numbers show" })).toBeNull();
  });

  it("leaves the intro tour without times", () => {
    open("/run/intro");
    wait(30);
    submit(4);
    press("Review the 4 Answers");
    press("Review Question 1");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByText(/You spent/)).toBeNull();
  });
});

describe("the times on the results page", () => {
  function finish(mode: "timed" | "untimed") {
    const page = open(`/run/rw?mode=${mode}`);
    // 40 seconds each, and a long stop at questions 2, 4 and 5
    for (let i = 1; i <= 27; i++) {
      wait({ 2: 150, 4: 220, 5: 80 }[i] ?? 40);
      if (i < 27) press("Next");
    }
    submit();
    return page;
  }

  it("says where the time went, before anything is pressed", () => {
    finish("timed");
    // 450 of 1410 seconds
    expect(screen.getByText("More than a quarter of your time went to 3 questions: 2, 4 and 5.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 4, Skipped" })).toBeInTheDocument();
  });

  it("switches the numbers to times against the pace of the module, and back", () => {
    finish("timed");
    press("Time");
    const map = within(screen.getByRole("list", { name: "Your time" }));
    expect(map.getAllByRole("button")).toHaveLength(27);
    expect(map.getByRole("button", { name: "Question 4, 3 min 40 sec, Skipped" })).toHaveTextContent("43:40");
    expect(map.getByRole("button", { name: /^Question 1,/ })).toHaveAttribute("data-level", "0");
    expect(map.getByRole("button", { name: /^Question 5,/ })).toHaveAttribute("data-level", "1");
    expect(map.getByRole("button", { name: /^Question 4,/ })).toHaveAttribute("data-level", "2");
    expect(screen.getByText("To finish on time you have about 1:11 for each question.")).toBeInTheDocument();
    expect(screen.getByText("Over 1:11")).toBeInTheDocument();
    press("Answers");
    expect(screen.getByRole("list", { name: "Your answers" })).toBeInTheDocument();
  });

  it("has no pace to compare with in untimed practice: the slowest three stand out", () => {
    finish("untimed");
    press("Time");
    expect(screen.queryByText(/To finish on time/)).toBeNull();
    expect(screen.getByRole("button", { name: /^Question 5,/ })).toHaveAttribute("data-level", "2");
    expect(screen.getByRole("button", { name: /^Question 1,/ })).toHaveAttribute("data-level", "0");
    expect(screen.getByText("Your slowest 3")).toBeInTheDocument();
  });

  it("says the time in the review, and goes back to the times", () => {
    finish("timed");
    press("Time");
    press("Question 4, 3 min 40 sec, Skipped");
    expect(within(screen.getByRole("dialog")).getByText("You spent 3:40 here")).toBeInTheDocument();
    press("Mistakes 27");
    expect(within(screen.getByRole("dialog")).getByText("You spent 3:40 here")).toBeInTheDocument();
  });

  it("shows the same times when the saved test is opened later", () => {
    finish("timed");
    const { runId } = loadRunHistory().runs[0];
    cleanup();
    open(`/review/${runId}`);
    press("Time");
    expect(screen.getByRole("button", { name: "Question 4, 3 min 40 sec, Skipped" })).toBeInTheDocument();
  });
});

describe("the sentence about the time", () => {
  const rest = (count: number, seconds: number) => Array.from({ length: count }, () => seconds);

  it("names the share of the slowest three", () => {
    expect(timeSentence([...rest(24, 10), 300, 300, 300])).toBe("More than three quarters of your time went to 3 questions: 25, 26 and 27.");
    expect(timeSentence([200, ...rest(24, 20), 200, 200])).toBe("More than half of your time went to 3 questions: 1, 26 and 27.");
  });

  it("does not call an even test uneven, nor a short one", () => {
    const even = "Your time was spread evenly across the questions.";
    expect(timeSentence(rest(27, 60))).toBe(even);
    expect(timeSentence(rest(10, 60))).toBe(even);
    expect(timeSentence(rest(27, 0))).toBe(even);
  });

  it("counts a question as over the pace only past it", () => {
    expect([71, 72, 142, 143].map((seconds) => timeLevel(seconds, 71))).toEqual([0, 1, 1, 2]);
  });
});
