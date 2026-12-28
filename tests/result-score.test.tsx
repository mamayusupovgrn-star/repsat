import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ModuleSummaryScreen } from "../src/components/summary/ModuleSummaryScreen";
import { getQuestionBank } from "../src/data/questions";
import { scoreCompletedRun } from "../src/engine/scoring-engine";
import { estimateModuleScore, estimateSectionScore } from "../src/progress/sat-estimate";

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

describe("the estimated score of a whole section, both modules", () => {
  it("comes within 30 points of scores the official app gave", () => {
    // Bluebook practice test 1, published by Applerouth: right answers, second module, score
    const real = [
      ["rw", 43, 54, "easier", 560],
      ["rw", 30, 54, "harder", 560],
      ["math", 15, 44, "harder", 460],
    ] as const;
    for (const [section, right, total, route, score] of real) {
      expect(Math.abs(estimateSectionScore(section, right, total, route).score - score)).toBeLessThanOrEqual(30);
    }
  });

  it("changes little with the route for a student right at the line", () => {
    // About as many more right on the easier Module 2 as a student at that level gets
    for (const [section, easier, harder, total] of [["rw", 37, 28, 54], ["math", 30, 23, 44]] as const) {
      const gap = estimateSectionScore(section, harder, total, "harder").score - estimateSectionScore(section, easier, total, "easier").score;
      expect(Math.abs(gap)).toBeLessThanOrEqual(50);
    }
  });

  it("puts a single module between the two routes for the same share right", () => {
    for (const section of ["rw", "math"] as const) {
      for (const share of [0.4, 0.6, 0.75]) {
        const one = estimateModuleScore(section, share * 100, 100).score;
        const harder = estimateSectionScore(section, share * 100, 100, "harder").score;
        expect(harder).toBeGreaterThan(one);
        expect(harder - one).toBeLessThanOrEqual(80);
        expect(estimateSectionScore(section, share * 100, 100, "easier").score).toBeLessThan(one);
      }
    }
  });

  it("reaches 800 only with every answer right on the harder route", () => {
    expect(estimateSectionScore("rw", 54, 54, "harder")).toEqual({ score: 800, low: 770, high: 800 });
    expect(estimateSectionScore("rw", 53, 54, "harder").score).toBeLessThan(800);
    // The most the easier route allows: 16 of 27 in Module 1, then all of Module 2
    expect(estimateSectionScore("rw", 43, 54, "easier").score).toBeLessThanOrEqual(600);
    expect(estimateSectionScore("math", 35, 44, "easier").score).toBeLessThanOrEqual(600);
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
        <ModuleSummaryScreen result={result} questions={bank.questions} toolUsage={tools} onOneMoreRun={() => {}} onStart={() => {}} build={build} />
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
