import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { toIsoDay } from "../src/progress/dates";
import { saveCompletedRun } from "../src/storage/storage-service";

afterEach(cleanup);

function renderProgress() {
  return render(
    <MemoryRouter initialEntries={["/progress"]}>
      <App />
    </MemoryRouter>,
  );
}

describe("Progress page", () => {
  it("shows empty states and no NaN with no history", () => {
    const { container } = renderProgress();
    expect(screen.getByRole("heading", { level: 1, name: "Progress" })).toBeInTheDocument();
    expect(screen.getByText(/No tests yet/)).toBeInTheDocument();
    expect(screen.getByText("Finish a module to see your accuracy by topic")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN/);
  });

  it("shows topic accuracy and today's activity after a Math run", () => {
    const questions = getQuestionBank("math").questions;
    const answers: Record<string, string | null> = {};
    questions.forEach((q) => (answers[q.id] = q.type === "mcq" ? q.correctAnswer : null));
    saveCompletedRun({
      schemaVersion: 1,
      runId: "run-today",
      runType: "math",
      moduleTitle: "Math Module",
      timingMode: "timed",
      completedAtEpochMs: Date.now(),
      elapsedSeconds: 1500,
      expiredByTimer: false,
      totalQuestions: 22,
      correctCount: questions.filter((q) => q.type === "mcq").length,
      accuracyPercent: 80,
      toolUsage: {
        usedNavigation: false,
        highlightsCreated: 0,
        crossOutsUsed: 0,
        questionsFlagged: 0,
        calculatorOpened: false,
        referenceSheetOpened: false,
        gridInEntered: false,
      },
      submittedAnswers: answers,
    });

    const { container } = renderProgress();
    const math = screen.getByRole("region", { name: "Math topics" });
    expect(within(math).getByText("Algebra")).toBeInTheDocument();
    expect(within(math).getAllByText(/\d+%/).length).toBeGreaterThan(0);
    expect(container.querySelector(`[title^="${toIsoDay(new Date())}:"]`)).not.toBeNull();
    expect(screen.getByText(/Pace/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/NaN/);
  });
});
