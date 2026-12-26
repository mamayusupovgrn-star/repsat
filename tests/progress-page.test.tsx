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
    // One tank a topic, always in the same place, each opening its skills in Practice
    expect(within(math).getAllByRole("link").map((tank) => tank.getAttribute("href"))).toEqual([
      "/practice#algebra",
      "/practice#advanced-math",
      "/practice#problem-solving-and-data-analysis",
      "/practice#geometry-and-trigonometry",
    ]);
    expect(within(math).getByRole("link", { name: /^Algebra \d+% \d+ of \d+ right$/ })).toBeInTheDocument();
    // No Reading and Writing test yet: its four tanks are there, empty
    const rw = screen.getByRole("region", { name: "Reading and Writing topics" });
    expect(within(rw).getAllByText("Not tried yet")).toHaveLength(4);
    expect(rw.querySelector(".a-liquid")).toBeNull();
    expect(container.querySelector(`[title^="${toIsoDay(new Date())}:"]`)).not.toBeNull();
    const practice = screen.getByRole("region", { name: "Your practice" });
    expect(practice).toHaveTextContent("day streak");
    expect(practice).toHaveTextContent("Pace per question: 68 s in Math (test day allows 95 s).");
    expect(container.textContent).not.toMatch(/NaN/);
  });

  it("shows the newest three tests, and the rest when asked", () => {
    for (let i = 1; i <= 5; i++) {
      saveCompletedRun({ ...validRun(`r${i}`, new Date(2026, 11, i, 12).getTime()), moduleTitle: `Test ${i}`, build: i === 5 ? "hard-short-1" : undefined });
    }
    renderProgress();
    const tests = screen.getByRole("region", { name: "Tests" });
    const names = () => within(tests).getAllByRole("link").map((link) => link.textContent);
    expect(names()).toEqual(["Test 5", "Test 4", "Test 3"]);

    // A full module shows its score. A built test has none, so it shows how much was right
    const [built, full] = within(tests).getAllByRole("listitem");
    expect(built).toHaveTextContent("50%");
    expect(built).toHaveTextContent("Dec 5");
    expect(built).toHaveTextContent("1 of 2 right");
    expect(full.querySelector(".m-tank")!.textContent).toMatch(/^\d{3}$/);
    expect(within(tests).getByRole("link", { name: /^Review Test 5/ })).toHaveAttribute("href", "/review/r5");

    fireEvent.click(within(tests).getByRole("button", { name: "See all 5" }));
    expect(names()).toHaveLength(5);
    fireEvent.click(within(tests).getByRole("button", { name: "Show fewer" }));
    expect(names()).toHaveLength(3);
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
