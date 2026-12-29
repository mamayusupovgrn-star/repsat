import type { ModuleNumber } from "../data/questions";
import type { RunType } from "../data/schemas/question-schema";
import type { HighlightRecord } from "../engine/highlight-engine";

export const ACTIVE_RUN_STORAGE_KEY = "repsat:v1:active-run";
export const RUN_HISTORY_STORAGE_KEY = "repsat:v1:history";
/** Modules and built tests. A full test is four of them. With every question of the site answered too, it fits an account's 1 MB. */
export const MAX_SAVED_RUNS = 150;
/** Practice tests, enough for every saved module of one */
export const MAX_SAVED_TESTS = 40;
export const TEST_DATE_STORAGE_KEY = "repsat:v1:test-date";
export const GOAL_STORAGE_KEY = "repsat:v1:goal";
/** What the student asked to be called. Plain text; empty once removed. */
export const NAME_STORAGE_KEY = "repsat:v1:name";
/** What the student said in the welcome questions, and the day they finished them */
export const WELCOME_STORAGE_KEY = "repsat:v1:welcome";
export const THEME_STORAGE_KEY = "repsat:v1:theme";
export const ACTIVITY_STORAGE_KEY = "repsat:v1:activity";
export const MISTAKES_STORAGE_KEY = "repsat:v1:mistakes";
export const LEARNED_STORAGE_KEY = "repsat:v1:learned";
export const WORDS_STORAGE_KEY = "repsat:v1:words";
export const TOPIC_ANSWERS_STORAGE_KEY = "repsat:v1:topic-answers";
export const TOPIC_MARKS_STORAGE_KEY = "repsat:v1:topic-marks";
export const DAILY_STORAGE_KEY = "repsat:v1:daily";
export const PRACTICE_TESTS_STORAGE_KEY = "repsat:v1:practice-tests";
/** "off" once the student turned the count of right and wrong answers off. */
export const COUNT_STORAGE_KEY = "repsat:v1:count-answers";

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
  /** The local day it was first answered; omitted for an answer given before this was kept */
  answeredOn?: string;
  flagged: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  crossOutUndoStack: Array<Array<"A" | "B" | "C" | "D">>;
}

export interface ActiveRunState {
  schemaVersion: 1;
  runId: string;
  runType: RunType;
  /** Practice set number (1–3) for R&W and Math; defaults to 1 when omitted */
  moduleNumber?: ModuleNumber;
  /** A test built from the topic pool, e.g. "hard-short-3", or a practice test module, "pt-1" / "pt-2"; omitted for the fixed sets */
  build?: string;
  timingMode: TimingMode;
  startedAtEpochMs: number;
  /** Absolute epoch ms deadline in timed mode; null in untimed mode */
  deadlineEpochMs: number | null;
  timerHidden: boolean;
  fiveMinAlertShown: boolean;
  currentIndex: number;
  /** The question at that place; omitted for a run saved before the tests got the SAT's order */
  currentQuestionId?: string;
  view: "question" | "check-your-work";
  attempts: Record<string, QuestionAttemptState>;
  highlights: Record<string, HighlightRecord[]>;
  dismissedHints: string[];
  tipsSkipped: boolean;
  toolUsage: ToolUsageStats;
  /** Seconds each question has been on the screen; omitted for a run begun before they were measured */
  questionSeconds?: Record<string, number>;
  lastSavedAtEpochMs: number;
}

/**
 * A finished test. One whose time ran out while the student was away, with questions left, is saved without a
 * score (`correctCount` null): it shows what was answered, and counts as a test not taken yet.
 */
export interface CompletedRunRecord {
  schemaVersion: 1;
  runId: string;
  runType: "intro" | "rw" | "math";
  /** Practice set number (1–3); omitted on older saves (treated as Set 1) */
  moduleNumber?: ModuleNumber;
  /** A test built from the topic pool, e.g. "hard-short-3"; omitted for the fixed sets */
  build?: string;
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
  /** Whole seconds on each question; omitted on older saves */
  questionSeconds?: Record<string, number>;
}

/** False for a test left while its clock ran out */
export const isFinished = (run: Pick<CompletedRunRecord, "correctCount">): boolean => run.correctCount !== null;

/** How many questions got an answer */
export const answeredIn = (answers: Record<string, string | null>): number =>
  Object.values(answers).filter((answer) => answer?.trim()).length;
