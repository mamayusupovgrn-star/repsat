import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { toIsoDay } from "../src/progress/dates";
import { saveCompletedRun } from "../src/storage/storage-service";
import { RUN_HISTORY_STORAGE_KEY } from "../src/storage/storage-schema";
import { validRun } from "./sync-helpers";
import { resetSync, runtimeMock, setSync, SIGNED_IN } from "./sync-mock";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

afterEach(() => {
  cleanup();
  resetSync();
});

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

  it("Clear History says it only affects this browser when signed out", () => {
    saveCompletedRun(validRun("r1", Date.now()));
    renderProgress();
    fireEvent.click(screen.getByRole("button", { name: "Clear History" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("from this browser");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear History" }));
    expect(localStorage.getItem(RUN_HISTORY_STORAGE_KEY)).toBeNull();
  });

  it("while a sign-in question is waiting, says this browser's progress is not in the account yet", () => {
    saveCompletedRun(validRun("r1", Date.now()));
    setSync({ ...SIGNED_IN, question: "is-it-yours" });
    renderProgress();
    expect(screen.getByText("Built from the tests saved in this browser.")).toBeInTheDocument();
    expect(screen.getByText("Saved only in this browser on this device.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear History" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("from this browser.");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("every device");
  });

  it("flags a waiting sign-in question on app pages, with a link to answer it", () => {
    setSync(SIGNED_IN);
    renderProgress();
    expect(screen.queryByRole("link", { name: "Answer it" })).toBeNull();
    cleanup();

    setSync({ ...SIGNED_IN, question: "replace" });
    renderProgress();
    expect(screen.getByText("Sign-in isn't finished. One question is waiting for your answer.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Answer it" })).toHaveAttribute("href", "/account");
  });

  it("Clear History while signed in clears the account's copy too", () => {
    saveCompletedRun(validRun("r1", Date.now()));
    setSync(SIGNED_IN);
    renderProgress();
    expect(screen.getByText("Built from the tests saved to your account.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear History" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("from your account and every device");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear History" }));
    expect(runtimeMock.forceKeys).toHaveBeenCalledWith([RUN_HISTORY_STORAGE_KEY]);
  });
});
