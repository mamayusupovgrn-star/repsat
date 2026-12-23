import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ModuleSummaryScreen } from "../src/components/summary/ModuleSummaryScreen";
import { getQuestionBank } from "../src/data/questions";
import { scoreCompletedRun } from "../src/engine/scoring-engine";
import { estimateModuleScore } from "../src/progress/sat-estimate";

afterEach(cleanup);

describe("the estimated SAT score of one module", () => {
  it("starts at 200, ends at 800, and never drops when one more answer is right", () => {
    for (const [section, total] of [["rw", 27], ["math", 22]] as const) {
      const scores = Array.from({ length: total + 1 }, (_, right) => estimateModuleScore(section, right, total).score);
      expect(scores[0]).toBe(200);
      expect(scores[total]).toBe(800);
      expect(scores).toEqual([...scores].sort((a, b) => a - b));
      expect(scores.every((score) => score % 10 === 0)).toBe(true);
    }
  });

  it("stays inside what the College Board's own tables give for the same share of right answers", () => {
    // Paper tests 4, 5, 6 and 9: 33 of 66 in Reading and Writing, 27 of 54 in Math
    const rw = estimateModuleScore("rw", 50, 100).score;
    const math = estimateModuleScore("math", 50, 100).score;
    expect(rw).toBeGreaterThanOrEqual(440);
    expect(rw).toBeLessThanOrEqual(490);
    expect(math).toBeGreaterThanOrEqual(445);
    expect(math).toBeLessThanOrEqual(470);
  });

  it("gives a range that stays on the 200 to 800 scale", () => {
    expect(estimateModuleScore("rw", 27, 27)).toEqual({ score: 800, low: 760, high: 800 });
    expect(estimateModuleScore("math", 0, 22)).toEqual({ score: 200, low: 200, high: 240 });
  });
});

describe("the results page", () => {
  const tools = { usedNavigation: false, highlightsCreated: 0, crossOutsUsed: 0, questionsFlagged: 0, calculatorOpened: false, referenceSheetOpened: false, gridInEntered: false };
  const show = (right: number, build?: string) => {
    const bank = getQuestionBank("rw", 1, build);
    const attempts = Object.fromEntries(
      bank.questions.map((q, i) => {
        const answer = q.type === "mcq" ? q.correctAnswer : null;
        return [q.id, { answer: i < right ? answer : null, flagged: false }];
      }),
    );
    const result = scoreCompletedRun({ bank, timingMode: "timed", attempts, startedAtEpochMs: 0, submittedAtEpochMs: 60_000, expiredByTimer: false });
    render(
      <MemoryRouter>
        <ModuleSummaryScreen result={result} questions={bank.questions} toolUsage={tools} onOneMoreRun={() => {}} build={build} />
      </MemoryRouter>,
    );
  };

  it("leads with the estimated SAT score, and says how sure it is", () => {
    show(20);
    const { score, low, high } = estimateModuleScore("rw", 20, 27);
    expect(screen.getByText("Estimated SAT Reading and Writing score")).toBeInTheDocument();
    expect(screen.getByText(String(score))).toBeInTheDocument();
    expect(screen.getByText(`Likely ${low} to ${high}, out of 800`)).toBeInTheDocument();
    expect(screen.getByText("20 of 27")).toBeInTheDocument();
    expect(screen.getByText(/your official score can differ/)).toBeInTheDocument();
    expect(screen.queryByText(/Outstanding|Perfect/)).toBeNull();
  });

  it("gives a medal from 90% right, and another word for a perfect test", () => {
    show(24);
    expect(screen.queryByText("Outstanding")).toBeNull();
    cleanup();
    show(25);
    expect(screen.getByText("Outstanding")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Spin the medal" })).toBeInTheDocument();
    cleanup();
    show(27);
    expect(screen.getByText("Perfect")).toBeInTheDocument();
  });

  it("shows no SAT score for a test with only one difficulty", () => {
    show(6, "easy-short-1");
    expect(screen.queryByText(/Estimated SAT/)).toBeNull();
    expect(screen.getByText("6 / 10")).toBeInTheDocument();
    expect(screen.getByText(/only easy questions/)).toBeInTheDocument();
  });

  it("sends a practice test module to the full test for its score", () => {
    show(20, "pt-1");
    expect(screen.queryByText(/Estimated SAT/)).toBeNull();
    expect(screen.getByText(/part of a full practice test/)).toBeInTheDocument();
  });
});
