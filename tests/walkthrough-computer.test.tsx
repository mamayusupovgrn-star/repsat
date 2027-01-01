import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { McqOptions } from "../src/components/exam/McqOptions";
import { useKeptGraph } from "../src/components/tools/useKeptGraph";
import { RunPage } from "../src/pages/RunPage";
import { startPracticeTest } from "../src/practice-test/store";
import { SavedRunReviewPage } from "../src/pages/SavedRunReviewPage";
import { saveCompletedRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

type Letter = "A" | "B" | "C" | "D";
const letters: Letter[] = ["A", "B", "C", "D"];

function Choices({ crossed = [], disabled = false, first = null }: { crossed?: Letter[]; disabled?: boolean; first?: Letter | null }) {
  const [picked, setPicked] = useState<Letter | null>(first);
  return (
    <McqOptions
      questionId="q"
      choices={letters.map((id) => ({ id, text: `Choice ${id}` }))}
      selectedChoiceId={picked}
      disabled={disabled}
      crossOutMode={false}
      crossedOutChoices={crossed}
      onSelect={setPicked}
      onToggleCrossOut={() => {}}
    />
  );
}

const radios = () => screen.getAllByRole("radio");
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });
const picked = () => radios().map((radio) => radio.getAttribute("aria-checked")).indexOf("true");

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

describe("the answer choices from the keyboard", () => {
  it("are one stop for Tab, and the arrows move between them", () => {
    render(<Choices />);
    expect(radios().map((radio) => radio.tabIndex)).toEqual([0, -1, -1, -1]);

    radios()[0].focus();
    press("ArrowDown");
    expect(radios()[1]).toHaveFocus();
    expect(picked()).toBe(1);
    expect(radios().map((radio) => radio.tabIndex)).toEqual([-1, 0, -1, -1]);

    press("ArrowRight");
    press("ArrowRight");
    expect(picked()).toBe(3);
    press("ArrowDown");
    expect(picked()).toBe(0);
    press("ArrowUp");
    expect(picked()).toBe(3);
    press("ArrowLeft");
    expect(picked()).toBe(2);
  });

  it("stop at a crossed-out choice, so it can be heard, without picking it", () => {
    render(<Choices first="A" crossed={["B"]} />);
    radios()[0].focus();
    press("ArrowDown");
    expect(radios()[1]).toHaveFocus();
    expect(picked()).toBe(0);

    press("ArrowDown");
    expect(picked()).toBe(2);
  });

  it("leave the browser's own shortcuts alone", () => {
    render(<Choices first="B" />);
    radios()[1].focus();
    press("ArrowLeft", { altKey: true });

    expect(picked()).toBe(1);
  });
});

describe("the calculator's graph", () => {
  const graph = { version: 11, expressions: { list: [{ id: "1", latex: "y=x^2" }] } };

  it("is still there after the page is reloaded", () => {
    const before = renderHook(() => useKeptGraph("run-1"));
    expect(before.result.current.current).toBeNull();
    before.result.current.current = graph;
    window.dispatchEvent(new Event("pagehide"));

    // A new page, without the old one having closed itself
    const after = renderHook(() => useKeptGraph("run-1"));
    expect(after.result.current.current).toEqual(graph);
  });

  it("is still there after leaving the test and coming back", () => {
    const before = renderHook(() => useKeptGraph("run-1"));
    before.result.current.current = graph;
    before.unmount();

    expect(renderHook(() => useKeptGraph("run-1")).result.current.current).toEqual(graph);
  });

  it("does not follow the student into another test", () => {
    const before = renderHook(() => useKeptGraph("run-1"));
    before.result.current.current = graph;
    before.unmount();

    expect(renderHook(() => useKeptGraph("run-2")).result.current.current).toBeNull();
  });

  it("starts empty when what was kept is damaged", () => {
    window.sessionStorage.setItem("repsat:v1:graph", "{damaged");

    expect(renderHook(() => useKeptGraph("run-1")).result.current.current).toBeNull();
  });
});

function openRun(address: string) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/run/math" element={<RunPage runType="math" />} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
}

describe("the topic below a question", () => {
  it("is not shown during a full practice test, where it would be a hint", () => {
    startPracticeTest(["math"], "timed");
    openRun("/run/math?mode=timed&build=pt-1");

    expect(screen.getByRole("button", { name: "Question 1 of 22" })).toBeInTheDocument();
    expect(document.querySelector(".a-test-about")!.textContent).toBe("");
  });

  it("still shows in a module taken by itself", () => {
    openRun("/run/math?mode=timed");

    expect(document.querySelector(".a-test-about")!.textContent).not.toBe("");
  });
});

describe("the review page of a saved module", () => {
  it("leaves the legal lines to the page's footer, and lines its title up with the results", () => {
    saveCompletedRun({
      schemaVersion: 1,
      runId: "run-1",
      runType: "math",
      moduleNumber: 1,
      moduleTitle: "Math · Set 1",
      timingMode: "timed",
      completedAtEpochMs: Date.now(),
      elapsedSeconds: 60,
      expiredByTimer: false,
      totalQuestions: 22,
      correctCount: 0,
      accuracyPercent: 0,
      toolUsage: {
        usedNavigation: false,
        highlightsCreated: 0,
        crossOutsUsed: 0,
        questionsFlagged: 0,
        calculatorOpened: false,
        referenceSheetOpened: false,
        gridInEntered: false,
      },
      submittedAnswers: {},
      flaggedQuestionIds: [],
    });
    render(
      <MemoryRouter initialEntries={["/review/run-1"]}>
        <Routes>
          <Route path="/review/:runId" element={<SavedRunReviewPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.queryByRole("complementary", { name: "Trademark and companion notice" })).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).closest(".r-saved > .a-scene")).not.toBeNull();
    // One size of text on every button of the row
    const row = screen.getByRole("button", { name: "Share result" }).parentElement!;
    for (const button of row.children) expect(button).toHaveClass("a-btn");
    expect(screen.getByText("Choose a number to open that question.")).toBeInTheDocument();
  });
});
