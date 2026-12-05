import type { RunType } from "../data/schemas/question-schema";
import type { HighlightRecord } from "../engine/highlight-engine";

export const ACTIVE_RUN_STORAGE_KEY = "repsat:v1:active-run";
export const RUN_HISTORY_STORAGE_KEY = "repsat:v1:history";
export const MAX_SAVED_RUNS = 10;
export const TEST_DATE_STORAGE_KEY = "repsat:v1:test-date";

export type TimingMode = "timed" | "untimed";

export interface ToolUsageStats {
  usedNavigation: boolean;
  highlightsCreated: number;
  crossOutsUsed: number;
  questionsFlagged: number;
  calculatorOpened: boolean;
  referenceSheetOpened: boolean;
  gridInEntered: boolean;
}

export interface QuestionAttemptState {
  answer: string | null;
  flagged: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  crossOutUndoStack: Array<Array<"A" | "B" | "C" | "D">>;
}

export interface ActiveRunState {
  schemaVersion: 1;
  runId: string;
  runType: RunType;
  timingMode: TimingMode;
  startedAtEpochMs: number;
  /** Absolute epoch ms deadline in timed mode; null in untimed mode */
  deadlineEpochMs: number | null;
  timerHidden: boolean;
  fiveMinAlertShown: boolean;
  currentIndex: number;
  view: "question" | "check-your-work";
  attempts: Record<string, QuestionAttemptState>;
  highlights: Record<string, HighlightRecord[]>;
  dismissedHints: string[];
  tipsSkipped: boolean;
  toolUsage: ToolUsageStats;
  lastSavedAtEpochMs: number;
}

export interface CompletedRunRecord {
  schemaVersion: 1;
  runId: string;
  runType: "intro" | "rw" | "math";
  moduleTitle: string;
  timingMode: TimingMode;
  completedAtEpochMs: number;
  elapsedSeconds: number;
  expiredByTimer: boolean;
  totalQuestions: number;
  correctCount: number | null;
  accuracyPercent: number | null;
  toolUsage: ToolUsageStats;
  submittedAnswers: Record<string, string | null>;
  flaggedQuestionIds?: string[];
}
