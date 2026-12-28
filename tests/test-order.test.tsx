import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildTestCount, DIFFICULTY_LEVELS, getBankInfo, runPlace, savedRunBank } from "../src/data/questions";
import { sets } from "../src/data/question-index";
import type { QuestionInfo } from "../src/data/schemas/question-schema";
import { startPracticeTest } from "../src/practice-test/store";
import { routes } from "../src/routes";
import { type ActiveRunState, type CompletedRunRecord } from "../src/storage/storage-schema";
import { loadActiveRun, saveActiveRun } from "../src/storage/storage-service";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const LEVELS = ["easy", "medium", "hard"];
const levels = (questions: QuestionInfo[]) => questions.map((q) => LEVELS.indexOf(q.difficulty));
const sorted = (list: number[]) => [...list].sort((a, b) => a - b);
const ids = (questions: QuestionInfo[]) => questions.map((q) => q.id);

/** Every question of a kind is next to the others, and each kind goes easy to hard */
function expectSatOrder(questions: QuestionInfo[]) {
  const kind = (q: QuestionInfo) => (q.domain === "Standard English Conventions" ? "grammar" : q.skill!.toLowerCase().replaceAll(" ", "-"));
  const kinds = questions.map(kind).filter((k, i, all) => k !== all[i - 1]);
  const order = [
    "words-in-context", "text-structure-and-purpose", "cross-text-connections", "central-ideas-and-details", "command-of-evidence",
    "inferences", "grammar", "transitions", "rhetorical-synthesis",
  ];
  expect(kinds).toEqual(order.filter((k) => kinds.includes(k)));
  for (const k of kinds) {
    const own = levels(questions.filter((q) => kind(q) === k));
    expect(own).toEqual(sorted(own));
  }
}

const toolUsage = { usedNavigation: false, highlightsCreated: 0, crossOutsUsed: 0, questionsFlagged: 0, calculatorOpened: false, referenceSheetOpened: false, gridInEntered: false };
const run = (more: Partial<ActiveRunState>): ActiveRunState => ({
  schemaVersion: 1, runId: "r", runType: "rw", moduleNumber: 1, timingMode: "untimed", startedAtEpochMs: Date.now(), deadlineEpochMs: null,
  timerHidden: false, fiveMinAlertShown: false, currentIndex: 0, view: "question", attempts: {}, highlights: {}, dismissedHints: [],
  tipsSkipped: true, toolUsage, lastSavedAtEpochMs: Date.now(), ...more,
});

describe("the order of the questions", () => {
  it("is the SAT's in every built Reading and Writing test", () => {
    for (const level of DIFFICULTY_LEVELS) {
      for (const length of ["short", "module"] as const) {
        for (let n = 1; n <= buildTestCount("rw", length, level); n++) expectSatOrder(getBankInfo("rw", 1, `${level}-${length}-${n}`).questions);
      }
    }
  });

  it("is the SAT's in the three sets, which keep their questions", () => {
    for (const n of [1, 2, 3]) {
      const rw = getBankInfo("rw", n).questions;
      expectSatOrder(rw);
      expect(ids(rw).sort()).toEqual(ids(sets[`rw-module-${n}`].questions).sort());
      const math = getBankInfo("math", n).questions;
      expect(levels(math)).toEqual(sorted(levels(math)));
      expect(ids(math).sort()).toEqual(ids(sets[`math-module-${n}`].questions).sort());
    }
  });
});

describe("a test begun before it had that order", () => {
  const before = sets["rw-module-1"].questions;

  it("goes on at the question it was left on, not at its old number", () => {
    before.forEach((question, currentIndex) => {
      expect(getBankInfo("rw", 1).questions[runPlace(run({ currentIndex }))].id).toBe(question.id);
    });
  });

  it("goes by the question once the run remembers it", () => {
    const { id } = getBankInfo("rw", 1).questions[20];
    expect(runPlace(run({ currentIndex: 3, currentQuestionId: id }))).toBe(20);
    // A question that has left the test since: its number is the best there is
    expect(runPlace(run({ currentIndex: 3, currentQuestionId: "gone" }))).toBeGreaterThanOrEqual(0);
    expect(runPlace(run({ currentIndex: 99 }))).toBe(26);
    // A module of a full test keeps the order it was made with
    startPracticeTest(["rw"], "untimed");
    expect(runPlace(run({ build: "pt-1", currentIndex: 3 }))).toBe(3);
  });

  it("opens there on the page, with its answers, and remembers the question from then on", async () => {
    const { id } = before[11];
    saveActiveRun(run({ currentIndex: 11, attempts: { [id]: { answer: "C", flagged: true, crossedOutChoices: [], crossOutUndoStack: [] } } }));
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ["/run/rw?mode=untimed"] })} />);
    const place = getBankInfo("rw", 1).questions.findIndex((q) => q.id === id);
    await screen.findByRole("main", { name: `Question ${place + 1} of 27` });
    expect(place).not.toBe(11);
    expect(screen.getAllByRole("radio").findIndex((choice) => choice.getAttribute("aria-checked") === "true" || (choice as HTMLInputElement).checked)).toBe(2);
    // It is saved after the page is drawn
    await waitFor(() => expect(loadActiveRun().run).toMatchObject({ currentIndex: place, currentQuestionId: id }));
  });

  it("shows a finished one with the questions it had, in the new order", () => {
    // Taken when RW1-03 was still in the place of RW1-28
    const had = ids(before).map((id) => (id === "RW1-28" ? "RW1-03" : id));
    const record = { runType: "rw", moduleNumber: 1, submittedAnswers: Object.fromEntries(had.map((id) => [id, "A"])) } as unknown as CompletedRunRecord;
    const { questions } = savedRunBank(record);
    expect(ids(questions).sort()).toEqual([...had].sort());
    expectSatOrder(questions);
  });
});
