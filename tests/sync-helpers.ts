import type { CompletedRunRecord } from "../src/storage/storage-schema";

/** A saved set that passes the app's own history check */
export function validRun(runId: string, completedAtEpochMs: number): CompletedRunRecord {
  return {
    schemaVersion: 1,
    runId,
    runType: "rw",
    moduleTitle: "Reading and Writing",
    timingMode: "timed",
    completedAtEpochMs,
    elapsedSeconds: 60,
    expiredByTimer: false,
    totalQuestions: 2,
    correctCount: 1,
    accuracyPercent: 50,
    toolUsage: {
      usedNavigation: false,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 0,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    submittedAnswers: { "RW-0001": "A", "RW-0002": null },
  };
}

export const runs = (...ids: [string, number][]) => JSON.stringify(ids.map(([id, at]) => validRun(id, at)));
