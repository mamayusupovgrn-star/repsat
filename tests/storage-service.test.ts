import { afterEach, describe, expect, it, vi } from "vitest";
import { ACTIVE_RUN_STORAGE_KEY as ACTIVE_KEY, MISTAKES_STORAGE_KEY, RUN_HISTORY_STORAGE_KEY as HISTORY_KEY } from "../src/storage/storage-schema";
import {
  ACTIVE_RUN_STORAGE_KEY,
  MAX_SAVED_RUNS,
  RUN_HISTORY_STORAGE_KEY,
  type ActiveRunState,
  type CompletedRunRecord,
} from "../src/storage/storage-schema";
import {
  clearActiveRun,
  clearRunHistory,
  getCompletedRunById,
  loadActiveRun,
  loadRunHistory,
  saveActiveRun,
  saveCompletedRun,
} from "../src/storage/storage-service";

function makeActiveRun(overrides: Partial<ActiveRunState> = {}): ActiveRunState {
  return {
    schemaVersion: 1,
    runId: "run-rw-1",
    runType: "rw",
    timingMode: "timed",
    startedAtEpochMs: 1_700_000_000_000,
    deadlineEpochMs: 1_700_001_920_000,
    timerHidden: false,
    fiveMinAlertShown: false,
    currentIndex: 1,
    view: "question",
    attempts: {
      "RW1-01": {
        answer: "B",
        flagged: true,
        crossedOutChoices: [],
        crossOutUndoStack: [],
      },
    },
    highlights: {},
    dismissedHints: [],
    tipsSkipped: false,
    toolUsage: {
      usedNavigation: true,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 1,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    lastSavedAtEpochMs: 1_700_000_050_000,
    ...overrides,
  };
}

function makeCompletedRun(
  index: number,
  overrides: Partial<CompletedRunRecord> = {},
): CompletedRunRecord {
  return {
    schemaVersion: 1,
    runId: `completed-${index}`,
    runType: index % 2 === 0 ? "math" : "rw",
    moduleTitle: index % 2 === 0 ? "Math Module" : "Reading & Writing Module",
    timingMode: "untimed",
    completedAtEpochMs: 1_700_000_000_000 + index * 1000,
    elapsedSeconds: 120 + index,
    expiredByTimer: false,
    totalQuestions: 6,
    correctCount: 5,
    accuracyPercent: 83.3,
    toolUsage: {
      usedNavigation: true,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 0,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    submittedAnswers: { "M1-01": "B" },
    flaggedQuestionIds: [],
    ...overrides,
  };
}

describe("storage-service", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("saves, loads, and clears ActiveRunState cleanly", () => {
    expect(loadActiveRun()).toEqual({ run: null, corrupted: false });

    const sample = makeActiveRun();
    expect(saveActiveRun(sample)).toBe(true);
    expect(loadActiveRun()).toEqual({ run: sample, corrupted: false });

    clearActiveRun();
    expect(loadActiveRun()).toEqual({ run: null, corrupted: false });
  });

  it("saves completed scored runs newest-first, caps strictly at MAX_SAVED_RUNS, excludes intro runs, and clears history", () => {
    expect(loadRunHistory()).toEqual({ runs: [], corrupted: false });

    // Saving an intro run must be ignored
    saveCompletedRun(
      makeCompletedRun(0, {
        runId: "intro-1",
        runType: "intro",
        moduleTitle: "Intro Mini-Run",
        correctCount: null,
        accuracyPercent: null,
      }),
    );
    expect(loadRunHistory()).toEqual({ runs: [], corrupted: false });

    // Save cap + 2 scored runs -> strictly keeps the newest MAX_SAVED_RUNS
    for (let i = 1; i <= MAX_SAVED_RUNS + 2; i += 1) {
      saveCompletedRun(makeCompletedRun(i));
    }

    const { runs, corrupted } = loadRunHistory();
    expect(corrupted).toBe(false);
    expect(runs).toHaveLength(MAX_SAVED_RUNS);
    expect(runs[0].runId).toBe(`completed-${MAX_SAVED_RUNS + 2}`);
    expect(runs[MAX_SAVED_RUNS - 1].runId).toBe("completed-3");
    expect(getCompletedRunById("completed-1")).toBeNull();
    expect(getCompletedRunById("completed-3")?.runId).toBe("completed-3");

    clearRunHistory();
    expect(loadRunHistory()).toEqual({ runs: [], corrupted: false });
  });

  it("handles corrupted JSON and wrong schemaVersion safely without throwing", () => {
    window.localStorage.setItem(ACTIVE_RUN_STORAGE_KEY, "{bad json");
    expect(loadActiveRun()).toEqual({ run: null, corrupted: true });
    expect(window.localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();

    window.localStorage.setItem(
      ACTIVE_RUN_STORAGE_KEY,
      JSON.stringify({ ...makeActiveRun(), schemaVersion: 99 }),
    );
    expect(loadActiveRun()).toEqual({ run: null, corrupted: true });
    expect(window.localStorage.getItem(ACTIVE_RUN_STORAGE_KEY)).toBeNull();

    window.localStorage.setItem(RUN_HISTORY_STORAGE_KEY, "{bad json");
    expect(loadRunHistory()).toEqual({ runs: [], corrupted: true });
    expect(window.localStorage.getItem(RUN_HISTORY_STORAGE_KEY)).toBeNull();

    window.localStorage.setItem(
      RUN_HISTORY_STORAGE_KEY,
      JSON.stringify([{ ...makeCompletedRun(1), schemaVersion: 99 }]),
    );
    expect(loadRunHistory()).toEqual({ runs: [], corrupted: true });
    expect(window.localStorage.getItem(RUN_HISTORY_STORAGE_KEY)).toBeNull();
  });

  it("returns false cleanly when localStorage.setItem throws QuotaExceededError", () => {
    const quotaError = new DOMException("Quota exceeded", "QuotaExceededError");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw quotaError;
    });

    expect(saveActiveRun(makeActiveRun())).toBe(false);
    expect(() => saveCompletedRun(makeCompletedRun(1))).not.toThrow();
  });
});

describe("brand rename", () => {
  it("keeps the v1 storage keys so saves survive the rename", () => {
    for (const key of [MISTAKES_STORAGE_KEY, HISTORY_KEY, ACTIVE_KEY]) expect(key.startsWith("repsat:v1:")).toBe(true);
  });
});
