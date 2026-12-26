import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { AlertTriangle, ArrowLeft, X } from "lucide-react";
import type { QuestionAsset, RunType } from "../data/schemas/question-schema";
import {
  getQuestionBank,
  resolveModuleNumber,
  type ModuleNumber,
} from "../data/questions";
import {
  canHideTimer,
  computeRemainingSeconds,
  createDeadlineEpochMs,
  FIVE_MINUTE_WARNING_SECONDS,
} from "../engine/timer-engine";
import {
  addOrReplaceHighlight,
  deleteHighlight,
  type HighlightColor,
  type HighlightRecord,
  updateHighlight,
} from "../engine/highlight-engine";
import {
  scoreCompletedRun,
  type RunSubmissionResult,
} from "../engine/scoring-engine";
import type {
  ActiveRunState,
  CompletedRunRecord,
  QuestionAttemptState,
  ToolUsageStats,
} from "../storage/storage-schema";
import {
  clearActiveRun,
  loadActiveRun,
  saveActiveRun,
  saveCompletedRun,
  findEarlierRuns,
} from "../storage/storage-service";
import { ExamHeader } from "../components/exam/ExamHeader";
import { ExamFooter } from "../components/exam/ExamFooter";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { SplitPane } from "../components/exam/SplitPane";
import { PassagePane } from "../components/exam/PassagePane";
import { QuestionPane } from "../components/exam/QuestionPane";
import { DiagramZoomModal } from "../components/exam/DiagramZoomModal";
import { INITIAL_CALCULATOR_STATE, type CalculatorState } from "../components/tools/calculator-state";
import { GraphingCalculator } from "../components/tools/GraphingCalculator";
import { ReferenceSheetModal } from "../components/tools/ReferenceSheetModal";
import { CheckYourWorkScreen } from "../components/summary/CheckYourWorkScreen";
import { ModuleSummaryScreen } from "../components/summary/ModuleSummaryScreen";
import { MiniRunCompleteScreen } from "../components/summary/MiniRunCompleteScreen";
import { recordRunPractice } from "../progress/record";
import { recordPracticeModule } from "../practice-test/store";
import { usePageMeta } from "../components/app/usePageMeta";
import { useQuestionTime, type QuestionSeconds } from "./useQuestionTime";

export interface ExamRunPageProps {
  runType: RunType;
}

const DEFAULT_ATTEMPT: QuestionAttemptState = {
  answer: null,
  flagged: false,
  crossedOutChoices: [],
  crossOutUndoStack: [],
};

const INITIAL_TOOL_USAGE: ToolUsageStats = {
  usedNavigation: false,
  highlightsCreated: 0,
  crossOutsUsed: 0,
  questionsFlagged: 0,
  calculatorOpened: false,
  referenceSheetOpened: false,
  gridInEntered: false,
};

function generateRunId(): string {
  return `run-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function resolveInitialTimingMode(
  runType: RunType,
  modeParam: string | null,
): "timed" | "untimed" {
  if (runType === "intro") return "untimed";
  return modeParam === "untimed" ? "untimed" : "timed";
}

interface HydratedBootSnapshot {
  runId: string;
  timingMode: "timed" | "untimed";
  startedAtEpochMs: number;
  deadlineEpochMs: number | null;
  remainingSeconds: number | null;
  timerHidden: boolean;
  fiveMinAlertShown: boolean;
  fiveMinAlertVisible: boolean;
  currentIndex: number;
  view: "question" | "check-your-work";
  attempts: Record<string, QuestionAttemptState>;
  highlights: Record<string, HighlightRecord[]>;
  dismissedHints: string[];
  tipsSkipped: boolean;
  toolUsage: ToolUsageStats;
  questionSeconds: QuestionSeconds | undefined;
  corruptedStorageRecovered: boolean;
  /** The run was picked up from a save, not started just now */
  resumed: boolean;
}

function computeBootSnapshot(
  runType: RunType,
  moduleNumber: ModuleNumber,
  build: string | undefined,
  modeParam: string | null,
  totalQuestions: number,
  defaultDurationSeconds: number | null,
): HydratedBootSnapshot {
  const { run: savedRun, corrupted } = loadActiveRun();
  const now = Date.now();

  if (
    savedRun !== null &&
    savedRun.runType === runType &&
    resolveModuleNumber(savedRun.moduleNumber) === moduleNumber &&
    savedRun.build === build
  ) {
    const remaining =
      savedRun.timingMode === "timed" && savedRun.deadlineEpochMs !== null
        ? computeRemainingSeconds(savedRun.deadlineEpochMs, now)
        : null;

    const inFinalFive =
      remaining !== null &&
      remaining > 0 &&
      remaining <= FIVE_MINUTE_WARNING_SECONDS;

    return {
      runId: savedRun.runId,
      timingMode: savedRun.timingMode,
      startedAtEpochMs: savedRun.startedAtEpochMs,
      deadlineEpochMs: savedRun.deadlineEpochMs,
      remainingSeconds: remaining,
      timerHidden: inFinalFive ? false : savedRun.timerHidden,
      fiveMinAlertShown: inFinalFive ? true : savedRun.fiveMinAlertShown,
      fiveMinAlertVisible: inFinalFive && !savedRun.fiveMinAlertShown,
      currentIndex: Math.max(
        0,
        Math.min(Math.max(0, totalQuestions - 1), savedRun.currentIndex),
      ),
      view: savedRun.view,
      attempts: savedRun.attempts,
      highlights: savedRun.highlights,
      dismissedHints: savedRun.dismissedHints,
      tipsSkipped: savedRun.tipsSkipped,
      toolUsage: savedRun.toolUsage,
      questionSeconds: savedRun.questionSeconds,
      corruptedStorageRecovered: corrupted,
      resumed: true,
    };
  }

  const nextMode = resolveInitialTimingMode(runType, modeParam);
  const nextDeadline =
    nextMode === "timed" && defaultDurationSeconds !== null
      ? createDeadlineEpochMs(now, defaultDurationSeconds)
      : null;

  return {
    runId: generateRunId(),
    timingMode: nextMode,
    startedAtEpochMs: now,
    deadlineEpochMs: nextDeadline,
    remainingSeconds:
      nextDeadline === null ? null : computeRemainingSeconds(nextDeadline, now),
    timerHidden: false,
    fiveMinAlertShown: false,
    fiveMinAlertVisible: false,
    currentIndex: 0,
    view: "question",
    attempts: {},
    highlights: {},
    dismissedHints: [],
    tipsSkipped: false,
    toolUsage: INITIAL_TOOL_USAGE,
    questionSeconds: {},
    corruptedStorageRecovered: corrupted,
    resumed: false,
  };
}

export function ExamRunPage({ runType }: ExamRunPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const moduleNumber: ModuleNumber =
    runType === "intro" ? 1 : resolveModuleNumber(searchParams.get("module"));
  const bank = getQuestionBank(runType, moduleNumber, searchParams.get("build"));
  usePageMeta(bank.title);
  // Only a build id that names a real test is kept, so a bad link runs (and saves) the plain set
  const build =
    bank.version === "built-1" || bank.version === "practice-test-1" ? (searchParams.get("build") ?? undefined) : undefined;
  // A practice test module hands over to the test's own page when it ends or is left
  const practiceStage = bank.version === "practice-test-1" ? (build === "pt-2" ? 2 : 1) : null;
  const totalQuestions = bank.questions.length;

  const bootRef = useRef<HydratedBootSnapshot | null>(null);
  if (bootRef.current === null) {
    bootRef.current = computeBootSnapshot(
      runType,
      moduleNumber,
      build,
      searchParams.get("mode"),
      totalQuestions,
      bank.defaultDurationSeconds,
    );
  }
  const boot = bootRef.current;

  const [recoveryVisible, setRecoveryVisible] = useState<boolean>(
    boot.corruptedStorageRecovered,
  );
  const [runId, setRunId] = useState<string>(boot.runId);
  const runIdRef = useRef(runId);
  runIdRef.current = runId;

  // Capture launch timestamp once per run so elapsed time and deadline share the exact origin.
  const [startedAtEpochMs, setStartedAtEpochMs] = useState<number>(
    boot.startedAtEpochMs,
  );

  // Mode Lock: captured once on run launch so changing query params mid-run never switches modes.
  const [timingMode, setTimingMode] = useState<"timed" | "untimed">(
    boot.timingMode,
  );

  // Anti-pause deadline timestamp: stored once per run launch, never mutated or paused.
  const [deadlineEpochMs, setDeadlineEpochMs] = useState<number | null>(
    boot.deadlineEpochMs,
  );

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
    boot.remainingSeconds,
  );

  const [timerHidden, setTimerHidden] = useState(boot.timerHidden);
  const [fiveMinAlertShown, setFiveMinAlertShown] = useState<boolean>(
    boot.fiveMinAlertShown,
  );
  const [fiveMinAlertVisible, setFiveMinAlertVisible] = useState<boolean>(
    boot.fiveMinAlertVisible,
  );
  const fiveMinAlertShownRef = useRef(boot.fiveMinAlertShown);
  const [isExpired, setIsExpired] = useState(false);

  const [view, setView] = useState<"question" | "check-your-work" | "submitted">(
    boot.view,
  );
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<RunSubmissionResult | null>(null);
  const [earlierRuns, setEarlierRuns] = useState<CompletedRunRecord[]>([]);
  const submissionLockRef = useRef(false);

  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [pickedIndex, setCurrentIndex] = useState(boot.currentIndex);
  // Capped: when the address changes to a shorter set, the page draws once before the run is reset
  const currentIndex = Math.min(pickedIndex, totalQuestions - 1);

  // A new question, screen or run opens at its top. They are swapped by setting state, which the router's
  // scroll restoration never sees, so the window would keep the place of the screen before. A run picked
  // up from a save is the screen that was left, so a reload or Back keeps its place. Instant, before the
  // paint, so nothing is seen sliding past.
  const shownScreen = `${runId}:${view}:${currentIndex}`;
  const shownScreenRef = useRef(boot.resumed ? shownScreen : "");
  const screenName =
    view === "submitted"
      ? runType === "intro"
        ? "Intro Tour complete"
        : "Results"
      : view === "check-your-work"
        ? "Check Your Work"
        : `Question ${currentIndex + 1} of ${totalQuestions}`;
  const mainRef = useRef<HTMLElement>(null);
  const announcementRef = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const before = shownScreenRef.current;
    if (before === shownScreen) return;
    shownScreenRef.current = shownScreen;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (before === "" || !mainRef.current || !announcementRef.current) return;

    // The button that was pressed is often gone with the old screen, or switched off: focus then goes to
    // the start of the new one, and its name is read out. Next and Back keep the focus, so that they can
    // be pressed again; the name is announced instead.
    const focused = document.activeElement;
    const focusLost = !focused || focused === document.body || focused.matches(":disabled");
    announcementRef.current.textContent = focusLost ? "" : screenName;
    if (focusLost) {
      mainRef.current.tabIndex = -1;
      mainRef.current.focus({ preventScroll: true });
    }
  }, [shownScreen, screenName]);
  // One <main> element for every screen: React keeps it when the screen changes. It can hold the focus
  // only while it was sent there: otherwise any click on its text would take the focus, and Tab would
  // start again from the top. When another window comes to the front it blurs but stays the active element.
  const mainProps = {
    ref: mainRef,
    "aria-label": screenName,
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (e.target === e.currentTarget && document.activeElement !== e.target) e.target.removeAttribute("tabindex");
    },
  };

  const [attempts, setAttempts] = useState<Record<string, QuestionAttemptState>>(
    boot.attempts,
  );
  const attemptsRef = useRef(attempts);
  attemptsRef.current = attempts;

  const [highlights, setHighlights] = useState<Record<string, HighlightRecord[]>>(
    boot.highlights,
  );
  const [highlighting, setHighlighting] = useState(true);
  const [crossOutMode, setCrossOutMode] = useState(false);
  const [dismissedHints, setDismissedHints] = useState<string[]>(
    boot.dismissedHints,
  );
  const [tipsSkipped, setTipsSkipped] = useState(boot.tipsSkipped);
  const [toolUsage, setToolUsage] = useState<ToolUsageStats>(boot.toolUsage);
  const toolUsageRef = useRef(toolUsage);
  toolUsageRef.current = toolUsage;

  const { read: readTimes, reset: resetTimes } = useQuestionTime({
    runId,
    questionId: view === "question" ? bank.questions[currentIndex].id : null,
    deadline: deadlineEpochMs,
    saved: boot.questionSeconds,
    onLeave: () => {
      const { run } = loadActiveRun();
      if (run?.runId === runIdRef.current) saveActiveRun({ ...run, questionSeconds: readTimes() });
    },
  });
  const timesRef = useRef({ read: readTimes, reset: resetTimes });

  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [referenceSheetOpen, setReferenceSheetOpen] = useState(false);
  const [calculatorState, setCalculatorState] = useState<CalculatorState>(
    INITIAL_CALCULATOR_STATE,
  );
  // The Desmos graph, when that is the calculator: not React state, so drawing on it re-renders nothing here
  const graphRef = useRef<unknown>(null);
  const [topPanel, setTopPanel] = useState<"calculator" | "reference">(
    "calculator",
  );
  const [zoomedAssetState, setZoomedAssetState] = useState<{
    asset: QuestionAsset;
    triggerEl: HTMLElement | null;
  } | null>(null);

  const prevRunKeyRef = useRef<string>(`${runType}:${moduleNumber}:${build}`);

  const resetRunState = useCallback(
    (nextMode: "timed" | "untimed", durationSeconds: number | null) => {
      clearActiveRun();
      timesRef.current.reset();
      const freshId = generateRunId();
      const freshStart = Date.now();
      const freshDeadline =
        nextMode === "timed" && durationSeconds !== null
          ? createDeadlineEpochMs(freshStart, durationSeconds)
          : null;

      submissionLockRef.current = false;
      fiveMinAlertShownRef.current = false;
      runIdRef.current = freshId;
      setRunId(freshId);
      setStartedAtEpochMs(freshStart);
      setTimingMode(nextMode);
      setDeadlineEpochMs(freshDeadline);
      setRemainingSeconds(
        freshDeadline === null
          ? null
          : computeRemainingSeconds(freshDeadline, freshStart),
      );
      setTimerHidden(false);
      setFiveMinAlertShown(false);
      setFiveMinAlertVisible(false);
      setIsExpired(false);
      setSubmissionResult(null);
      setView("question");
      setCurrentIndex(0);
      setAttempts({});
      setHighlights({});
      setCrossOutMode(false);
      setDirectionsOpen(false);
      setNavigatorOpen(false);
      setSubmitDialogOpen(false);
      setExitDialogOpen(false);
      setCalculatorOpen(false);
      setReferenceSheetOpen(false);
      setCalculatorState(INITIAL_CALCULATOR_STATE);
      graphRef.current = null;
      setZoomedAssetState(null);
      setToolUsage(INITIAL_TOOL_USAGE);
    },
    [],
  );

  // When switching between /run/intro, /run/rw, /run/math, or module sets while mounted, reset cleanly
  useEffect(() => {
    const nextKey = `${runType}:${moduleNumber}:${build}`;
    if (prevRunKeyRef.current === nextKey) return;
    prevRunKeyRef.current = nextKey;
    const nextMode = resolveInitialTimingMode(runType, searchParams.get("mode"));
    resetRunState(nextMode, bank.defaultDurationSeconds);
  }, [runType, moduleNumber, build, bank, searchParams, resetRunState]);

  const handleOneMoreRun = useCallback(() => {
    resetRunState(timingMode, bank.defaultDurationSeconds);
  }, [resetRunState, timingMode, bank.defaultDurationSeconds]);

  const isLocked = isExpired || view === "submitted";

  const finalizeRun = useCallback(
    (expiredByTimer: boolean) => {
      if (submissionLockRef.current) return;
      submissionLockRef.current = true;

      const submittedAtEpochMs = Date.now();
      const result = scoreCompletedRun({
        bank,
        timingMode,
        attempts: attemptsRef.current,
        questionSeconds: bank.bankId === "intro" ? undefined : timesRef.current.read(),
        startedAtEpochMs,
        submittedAtEpochMs,
        expiredByTimer,
      });

      clearActiveRun();

      if (bank.bankId === "rw" || bank.bankId === "math") {
        const submittedAnswers: Record<string, string | null> = {};
        const flaggedQuestionIds: string[] = [];
        const questionSeconds: QuestionSeconds = {};
        for (const item of result.questionResults) {
          submittedAnswers[item.questionId] = item.submittedAnswer;
          if (item.flagged) {
            flaggedQuestionIds.push(item.questionId);
          }
          if (item.seconds !== undefined) questionSeconds[item.questionId] = item.seconds;
        }
        const savedRuns = saveCompletedRun({
          schemaVersion: 1,
          runId: runIdRef.current,
          runType: bank.bankId,
          moduleNumber,
          ...(build ? { build } : {}),
          moduleTitle: bank.title,
          timingMode,
          completedAtEpochMs: submittedAtEpochMs,
          elapsedSeconds: result.elapsedSeconds,
          expiredByTimer: result.expiredByTimer,
          totalQuestions: result.totalQuestions,
          correctCount: result.correctCount,
          accuracyPercent: result.accuracyPercent,
          toolUsage: toolUsageRef.current,
          submittedAnswers,
          flaggedQuestionIds,
          ...(result.questionResults.some((item) => item.seconds !== undefined) ? { questionSeconds } : {}),
        });
        recordRunPractice(result, new Date(submittedAtEpochMs));
        if (practiceStage !== null) {
          recordPracticeModule(bank.bankId, practiceStage, submittedAnswers, submittedAtEpochMs, runIdRef.current);
          navigate("/test", { replace: true });
          return;
        }
        setEarlierRuns(findEarlierRuns(savedRuns, runIdRef.current, bank.bankId));
      }

      setSubmissionResult(result);
      if (expiredByTimer) {
        setIsExpired(true);
      }
      setView("submitted");
      setTimerHidden(false);
      setFiveMinAlertVisible(false);
      setDirectionsOpen(false);
      setExitDialogOpen(false);
      setSubmitDialogOpen(false);
      setNavigatorOpen(false);
      setCalculatorOpen(false);
      setReferenceSheetOpen(false);
      setZoomedAssetState(null);
    },
    [bank, moduleNumber, build, practiceStage, navigate, timingMode, startedAtEpochMs],
  );

  const finalizeRunRef = useRef(finalizeRun);
  finalizeRunRef.current = finalizeRun;

  // Auto-save active run snapshot on every state change while unfinished
  useEffect(() => {
    if (
      view === "submitted" ||
      submissionLockRef.current ||
      isExpired ||
      (deadlineEpochMs !== null &&
        computeRemainingSeconds(deadlineEpochMs, Date.now()) === 0)
    ) {
      return;
    }

    const activeSnapshot: ActiveRunState = {
      schemaVersion: 1,
      runId,
      runType,
      ...(runType !== "intro" ? { moduleNumber } : {}),
      ...(build ? { build } : {}),
      timingMode,
      startedAtEpochMs,
      deadlineEpochMs,
      timerHidden,
      fiveMinAlertShown,
      currentIndex,
      view,
      attempts,
      highlights,
      dismissedHints,
      tipsSkipped,
      toolUsage,
      questionSeconds: timesRef.current.read(),
      lastSavedAtEpochMs: Date.now(),
    };

    saveActiveRun(activeSnapshot);
  }, [
    runId,
    runType,
    moduleNumber,
    build,
    timingMode,
    startedAtEpochMs,
    deadlineEpochMs,
    timerHidden,
    fiveMinAlertShown,
    currentIndex,
    view,
    attempts,
    highlights,
    dismissedHints,
    tipsSkipped,
    toolUsage,
    isExpired,
  ]);

  useEffect(() => {
    if (
      timingMode !== "timed" ||
      deadlineEpochMs === null ||
      view === "submitted" ||
      submissionLockRef.current
    ) {
      return;
    }

    const syncTimer = (): boolean => {
      if (submissionLockRef.current) return true;
      const remaining = computeRemainingSeconds(deadlineEpochMs, Date.now());
      setRemainingSeconds(remaining);

      if (remaining === 0) {
        finalizeRunRef.current(true);
        return true;
      }

      if (remaining <= FIVE_MINUTE_WARNING_SECONDS) {
        setTimerHidden(false);
        if (!fiveMinAlertShownRef.current) {
          fiveMinAlertShownRef.current = true;
          setFiveMinAlertShown(true);
          setFiveMinAlertVisible(true);
        }
      }
      return false;
    };

    if (syncTimer()) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (syncTimer()) {
        window.clearInterval(intervalId);
      }
    }, 250);

    const handleResumeSync = () => {
      if (syncTimer()) {
        window.clearInterval(intervalId);
      }
    };

    window.addEventListener("focus", handleResumeSync);
    document.addEventListener("visibilitychange", handleResumeSync);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleResumeSync);
      document.removeEventListener("visibilitychange", handleResumeSync);
    };
  }, [timingMode, deadlineEpochMs, view]);

  const handleToggleTimerHidden = useCallback(() => {
    if (isLocked) return;
    if (
      timingMode === "timed" &&
      remainingSeconds !== null &&
      !canHideTimer(remainingSeconds)
    ) {
      setTimerHidden(false);
      return;
    }
    setTimerHidden((prev) => !prev);
  }, [isLocked, timingMode, remainingSeconds]);

  const handleToggleDirections = useCallback(() => {
    if (isLocked) return;
    setDirectionsOpen((prev) => !prev);
  }, [isLocked]);

  const handleCloseDirections = useCallback(() => {
    setDirectionsOpen(false);
  }, []);

  const handleDismissFiveMinAlert = useCallback(() => {
    setFiveMinAlertVisible(false);
  }, []);

  const handleRequestExit = useCallback(() => {
    if (view === "submitted") {
      navigate("/app");
      return;
    }
    setNavigatorOpen(false);
    setExitDialogOpen(true);
  }, [view, navigate]);

  const handleCancelExit = useCallback(() => {
    setExitDialogOpen(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setExitDialogOpen(false);
    navigate(practiceStage !== null ? "/test" : "/app");
  }, [navigate, practiceStage]);

  const handleBack = useCallback(() => {
    if (isLocked) return;
    setNavigatorOpen(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setToolUsage((u) => (u.usedNavigation ? u : { ...u, usedNavigation: true }));
  }, [isLocked]);

  const handleGoToCheckYourWork = useCallback(() => {
    if (isLocked) return;
    setNavigatorOpen(false);
    setView("check-your-work");
  }, [isLocked]);

  const handleBackToQuestions = useCallback(() => {
    if (isLocked) return;
    setView("question");
  }, [isLocked]);

  const handleRequestSubmit = useCallback(() => {
    if (isLocked) return;
    setSubmitDialogOpen(true);
  }, [isLocked]);

  const handleCancelSubmit = useCallback(() => {
    setSubmitDialogOpen(false);
  }, []);

  const handleConfirmSubmit = useCallback(() => {
    finalizeRun(false);
  }, [finalizeRun]);

  const handleNext = useCallback(() => {
    if (isLocked) return;
    setNavigatorOpen(false);
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
      setToolUsage((u) =>
        u.usedNavigation ? u : { ...u, usedNavigation: true },
      );
    } else {
      handleGoToCheckYourWork();
    }
  }, [isLocked, currentIndex, totalQuestions, handleGoToCheckYourWork]);

  const handleToggleNavigator = useCallback(() => {
    if (isLocked) return;
    setNavigatorOpen((prev) => !prev);
  }, [isLocked]);

  const handleCloseNavigator = useCallback(() => {
    setNavigatorOpen(false);
  }, []);

  const handleSelectQuestion = useCallback(
    (index: number) => {
      if (isLocked) return;
      const clamped = Math.max(0, Math.min(totalQuestions - 1, index));
      setCurrentIndex(clamped);
      setView("question");
      setToolUsage((u) =>
        u.usedNavigation ? u : { ...u, usedNavigation: true },
      );
    },
    [isLocked, totalQuestions],
  );

  const currentQuestion = bank.questions[currentIndex];
  const currentQuestionId = currentQuestion.id;
  const currentAttempt = attempts[currentQuestionId] ?? DEFAULT_ATTEMPT;
  const currentHighlights = highlights[currentQuestionId] ?? [];

  const handleAnswerChange = useCallback(
    (value: string | null) => {
      if (isLocked) return;
      setAttempts((prev) => {
        const existing = prev[currentQuestionId] ?? DEFAULT_ATTEMPT;
        if (value && existing.crossedOutChoices.includes(value as "A" | "B" | "C" | "D")) {
          return prev;
        }
        return {
          ...prev,
          [currentQuestionId]: {
            ...existing,
            answer: value,
          },
        };
      });
      if (
        currentQuestion.type === "grid-in" &&
        value !== null &&
        value.trim() !== ""
      ) {
        setToolUsage((u) =>
          u.gridInEntered ? u : { ...u, gridInEntered: true },
        );
      }
    },
    [isLocked, currentQuestionId, currentQuestion.type],
  );

  const handleToggleFlag = useCallback(() => {
    if (isLocked) return;
    setAttempts((prev) => {
      const existing = prev[currentQuestionId] ?? DEFAULT_ATTEMPT;
      const nextFlagged = !existing.flagged;
      if (nextFlagged) {
        setToolUsage((u) => ({
          ...u,
          questionsFlagged: u.questionsFlagged + 1,
        }));
      }
      return {
        ...prev,
        [currentQuestionId]: {
          ...existing,
          flagged: nextFlagged,
        },
      };
    });
  }, [isLocked, currentQuestionId]);

  const handleToggleCrossOutMode = useCallback(() => {
    if (isLocked) return;
    setCrossOutMode((prev) => !prev);
  }, [isLocked]);

  const handleToggleCrossOutChoice = useCallback(
    (choiceId: "A" | "B" | "C" | "D") => {
      if (isLocked) return;
      setAttempts((prev) => {
        const existing = prev[currentQuestionId] ?? DEFAULT_ATTEMPT;
        const undoSnapshot = [...existing.crossedOutChoices];
        const isAlreadyCrossed = existing.crossedOutChoices.includes(choiceId);

        const nextCrossedOut = isAlreadyCrossed
          ? existing.crossedOutChoices.filter((id) => id !== choiceId)
          : [...existing.crossedOutChoices, choiceId];

        const nextAnswer =
          !isAlreadyCrossed && existing.answer === choiceId
            ? null
            : existing.answer;

        if (!isAlreadyCrossed) {
          setToolUsage((u) => ({
            ...u,
            crossOutsUsed: u.crossOutsUsed + 1,
          }));
        }

        return {
          ...prev,
          [currentQuestionId]: {
            ...existing,
            answer: nextAnswer,
            crossedOutChoices: nextCrossedOut,
            crossOutUndoStack: [...existing.crossOutUndoStack, undoSnapshot],
          },
        };
      });
    },
    [isLocked, currentQuestionId],
  );

  const handleUndoCrossOut = useCallback(() => {
    if (isLocked) return;
    setAttempts((prev) => {
      const existing = prev[currentQuestionId] ?? DEFAULT_ATTEMPT;
      if (existing.crossOutUndoStack.length === 0) {
        return prev;
      }
      const nextStack = existing.crossOutUndoStack.slice(0, -1);
      const restored =
        existing.crossOutUndoStack[existing.crossOutUndoStack.length - 1];
      return {
        ...prev,
        [currentQuestionId]: {
          ...existing,
          crossedOutChoices: restored,
          crossOutUndoStack: nextStack,
        },
      };
    });
  }, [isLocked, currentQuestionId]);

  const handleAddHighlight = useCallback(
    (incoming: Omit<HighlightRecord, "id"> & { id?: string }) => {
      if (isLocked || currentQuestion.section !== "rw") return;
      setHighlights((prev) => ({
        ...prev,
        [currentQuestionId]: addOrReplaceHighlight(
          prev[currentQuestionId] ?? [],
          incoming,
        ),
      }));
      setToolUsage((u) => ({
        ...u,
        highlightsCreated: u.highlightsCreated + 1,
      }));
    },
    [isLocked, currentQuestion.section, currentQuestionId],
  );

  const handleUpdateHighlight = useCallback(
    (id: string, patch: { color?: HighlightColor; note?: string }) => {
      if (isLocked || currentQuestion.section !== "rw") return;
      setHighlights((prev) => ({
        ...prev,
        [currentQuestionId]: updateHighlight(
          prev[currentQuestionId] ?? [],
          id,
          patch,
        ),
      }));
    },
    [isLocked, currentQuestion.section, currentQuestionId],
  );

  const handleDeleteHighlight = useCallback(
    (id: string) => {
      if (isLocked || currentQuestion.section !== "rw") return;
      setHighlights((prev) => ({
        ...prev,
        [currentQuestionId]: deleteHighlight(
          prev[currentQuestionId] ?? [],
          id,
        ),
      }));
    },
    [isLocked, currentQuestion.section, currentQuestionId],
  );

  const handleDismissHint = useCallback((questionId: string) => {
    setDismissedHints((prev) =>
      prev.includes(questionId) ? prev : [...prev, questionId],
    );
  }, []);

  const handleSkipTips = useCallback(() => {
    setTipsSkipped(true);
  }, []);

  const handleToggleCalculator = useCallback(() => {
    if (isLocked) return;
    setCalculatorOpen((prev) => {
      const next = !prev;
      if (next) {
        setTopPanel("calculator");
        setToolUsage((u) =>
          u.calculatorOpened ? u : { ...u, calculatorOpened: true },
        );
      }
      return next;
    });
  }, [isLocked]);

  const handleCloseCalculator = useCallback(() => {
    setCalculatorOpen(false);
  }, []);

  const handleToggleReferenceSheet = useCallback(() => {
    if (isLocked) return;
    setReferenceSheetOpen((prev) => {
      const next = !prev;
      if (next) {
        setTopPanel("reference");
        setToolUsage((u) =>
          u.referenceSheetOpened ? u : { ...u, referenceSheetOpened: true },
        );
      }
      return next;
    });
  }, [isLocked]);

  const handleCloseReferenceSheet = useCallback(() => {
    setReferenceSheetOpen(false);
  }, []);

  const handleZoomAsset = useCallback(
    (asset: QuestionAsset, triggerElement?: HTMLElement | null) => {
      if (isLocked) return;
      setZoomedAssetState({
        asset,
        triggerEl: triggerElement ?? null,
      });
    },
    [isLocked],
  );

  const handleCloseZoomModal = useCallback(() => {
    setZoomedAssetState(null);
  }, []);

  const navigatorItems = useMemo(
    () =>
      bank.questions.map((q, idx) => {
        const att = attempts[q.id];
        const rawAns = att?.answer;
        const answered =
          rawAns !== null && rawAns !== undefined && rawAns.trim() !== "";
        return {
          id: q.id,
          number: idx + 1,
          answered,
          flagged: att?.flagged ?? false,
        };
      }),
    [bank.questions, attempts],
  );

  const unansweredCount = useMemo(
    () => navigatorItems.filter((item) => !item.answered).length,
    [navigatorItems],
  );

  const currentQuestionNumber = currentIndex + 1;
  const showMathTools =
    runType === "math" || currentQuestion.section === "math";

  const hasAssets = (currentQuestion.assets?.length ?? 0) > 0;
  const isSplitLayout =
    currentQuestion.section === "rw" ||
    (currentQuestion.section === "math" && hasAssets);

  const exitDialogBody =
    practiceStage !== null
      ? timingMode === "timed"
        ? "The module's timer keeps running while you're away. You can come back to it from your practice test."
        : "You can come back to this module from your practice test."
      : timingMode === "timed"
      ? "Timed tests cannot be paused. Exiting now will mark this test as incomplete and return you to the homepage."
      : "Leaving now will return you to the homepage.";

  const submitDialogTitle =
    runType === "intro" ? "Finish the intro tour?" : "Submit this module?";

  const afterSubmit =
    practiceStage !== null
      ? "Once you submit, your answers are locked and the test moves on."
      : "Once you submit, your answers are locked and you will see your practice summary.";
  const submitDialogBody =
    runType === "intro"
      ? "The intro tour is unscored. You can still review the 4 answers on the next screen."
      : unansweredCount === 0
        ? afterSubmit
        : `You have ${unansweredCount} unanswered ${unansweredCount === 1 ? "question" : "questions"}. ${afterSubmit}`;

  const submitDialogCancelLabel =
    runType === "intro" ? "Keep Exploring" : "Keep Reviewing";
  const submitDialogConfirmLabel =
    runType === "intro" ? "Finish Intro Tour" : "Submit Module";

  const questionPaneElement = (
    <QuestionPane
      runType={runType}
      question={currentQuestion}
      questionNumber={currentQuestionNumber}
      answer={currentAttempt.answer}
      disabled={isLocked}
      flagged={currentAttempt.flagged}
      crossOutMode={crossOutMode}
      crossedOutChoices={currentAttempt.crossedOutChoices}
      canUndoCrossOut={currentAttempt.crossOutUndoStack.length > 0}
      dismissedHints={dismissedHints}
      tipsSkipped={tipsSkipped}
      onAnswerChange={handleAnswerChange}
      onToggleFlag={handleToggleFlag}
      onToggleCrossOutMode={handleToggleCrossOutMode}
      onToggleCrossOutChoice={handleToggleCrossOutChoice}
      onUndoCrossOut={handleUndoCrossOut}
      onDismissHint={handleDismissHint}
      onSkipTips={handleSkipTips}
    />
  );

  return (
    <div className={view === "submitted" ? "flex min-h-svh flex-col ui-canvas" : "a-test ui-canvas"}>
      <p ref={announcementRef} role="status" data-testid="screen-announcement" className="sr-only" />
      {view === "submitted" ? (
        // The test is over, so its bar with the clock and the tools goes with it
        <header className="a-player-top">
          <button type="button" className="a-icon-btn" aria-label="Close results" onClick={handleRequestExit}>
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
          <h1 className="a-player-title">{bank.title}</h1>
        </header>
      ) : (
        <ExamHeader
          runType={runType}
          moduleTitle={bank.title}
          timingMode={timingMode}
          totalQuestions={totalQuestions}
          durationSeconds={bank.defaultDurationSeconds}
          remainingSeconds={remainingSeconds}
          timerHidden={timerHidden}
          onToggleTimerHidden={handleToggleTimerHidden}
          directionsOpen={directionsOpen}
          onToggleDirections={handleToggleDirections}
          onCloseDirections={handleCloseDirections}
          fiveMinAlertVisible={fiveMinAlertVisible}
          onDismissFiveMinAlert={handleDismissFiveMinAlert}
          isExpired={isLocked}
          isLocked={isLocked}
          highlighting={view === "question" && currentQuestion.section === "rw" ? highlighting : undefined}
          onToggleHighlighting={() => setHighlighting(!highlighting)}
          showMathTools={showMathTools}
          calculatorOpen={calculatorOpen && showMathTools && !isLocked}
          referenceSheetOpen={referenceSheetOpen && showMathTools && !isLocked}
          onToggleCalculator={handleToggleCalculator}
          onToggleReferenceSheet={handleToggleReferenceSheet}
          onRequestExit={handleRequestExit}
        />
      )}

      {recoveryVisible && (
        <div
          role="status"
          aria-live="polite"
          className="w-full bg-[var(--color-warning-bg)] px-4 py-2.5 md:px-6"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 text-[14px] font-medium text-[var(--color-warning-text)]">
            <div className="flex items-center gap-2">
              <AlertTriangle
                size={18}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0"
              />
              <span>
                We reset a corrupted browser save so Repset can continue
                normally.
              </span>
            </div>

            <button
              type="button"
              aria-label="Dismiss recovery notice"
              onClick={() => setRecoveryVisible(false)}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--color-warning-text)] transition-colors hover:bg-[var(--surface-2)]"
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {view === "submitted" && submissionResult ? (
        <main {...mainProps} className="flex w-full flex-1 flex-col bg-transparent">
          {submissionResult.runType === "intro" ? (
            <MiniRunCompleteScreen
              result={submissionResult}
              questions={bank.questions}
              toolUsage={toolUsage}
            />
          ) : (
            <ModuleSummaryScreen
              result={submissionResult}
              questions={bank.questions}
              toolUsage={toolUsage}
              onOneMoreRun={handleOneMoreRun}
              onStart={navigate}
              earlierRuns={earlierRuns}
              build={build}
              fresh
            />
          )}
        </main>
      ) : view === "check-your-work" ? (
        <main {...mainProps} className="a-test-main c-main">
          <CheckYourWorkScreen
            runType={runType}
            questions={bank.questions}
            attempts={attempts}
            disabled={isLocked}
            onSelectQuestion={handleSelectQuestion}
          />
        </main>
      ) : (
        <main {...mainProps} className="a-test-main">
          <SplitPane
            id={currentQuestionId}
            leftLabel={currentQuestion.section === "rw" ? "Passage" : "Figure"}
            left={
              isSplitLayout && (
                <PassagePane
                  questionId={currentQuestionId}
                  passage={currentQuestion.passage}
                  assets={currentQuestion.assets}
                  enableHighlights={currentQuestion.section === "rw" && highlighting}
                  highlights={currentHighlights}
                  disabled={isLocked}
                  onAddHighlight={handleAddHighlight}
                  onUpdateHighlight={handleUpdateHighlight}
                  onDeleteHighlight={handleDeleteHighlight}
                  onZoomAsset={handleZoomAsset}
                />
              )
            }
            right={questionPaneElement}
          />
        </main>
      )}

      {view === "question" && (
        <ExamFooter
          currentIndex={currentIndex}
          totalQuestions={totalQuestions}
          isLocked={isLocked}
          navigatorOpen={navigatorOpen}
          navigatorItems={navigatorItems}
          onToggleNavigator={handleToggleNavigator}
          onCloseNavigator={handleCloseNavigator}
          onSelectQuestion={handleSelectQuestion}
          onGoToCheckYourWork={handleGoToCheckYourWork}
          onBack={handleBack}
          onNext={handleNext}
          about={currentQuestion.domain}
        />
      )}

      {view === "check-your-work" && (
        <footer className="a-test-foot">
          <span className="a-test-about">{totalQuestions} questions</span>
          <div className="a-test-actions">
            <button
              type="button"
              className="a-test-btn"
              aria-label="Back to Questions"
              disabled={isLocked}
              onClick={handleBackToQuestions}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back</span>
            </button>
            <button type="button" className="a-test-btn a-test-btn-main" disabled={isLocked} onClick={handleRequestSubmit}>
              {submitDialogConfirmLabel}
            </button>
          </div>
        </footer>
      )}

      {/* Mounted for the whole run, so the panel keeps its place when an intro run moves between sections */}
      {runType !== "rw" && (
        <GraphingCalculator
          isOpen={calculatorOpen && showMathTools && !isLocked}
          state={calculatorState}
          onStateChange={setCalculatorState}
          graph={graphRef}
          onClose={handleCloseCalculator}
          zIndex={topPanel === "calculator" ? 41 : 40}
          onBringToFront={() => setTopPanel("calculator")}
        />
      )}

      <ReferenceSheetModal
        isOpen={referenceSheetOpen && showMathTools && !isLocked}
        onClose={handleCloseReferenceSheet}
        zIndex={topPanel === "reference" ? 41 : 40}
        onBringToFront={() => setTopPanel("reference")}
      />

      <DiagramZoomModal
        asset={isLocked ? null : (zoomedAssetState?.asset ?? null)}
        returnFocusTo={zoomedAssetState?.triggerEl ?? null}
        onClose={handleCloseZoomModal}
      />

      <ConfirmDialog
        isOpen={submitDialogOpen && !isLocked}
        title={submitDialogTitle}
        body={submitDialogBody}
        cancelLabel={submitDialogCancelLabel}
        confirmLabel={submitDialogConfirmLabel}
        confirmVariant="primary"
        onCancel={handleCancelSubmit}
        onConfirm={handleConfirmSubmit}
      />

      <ConfirmDialog
        isOpen={exitDialogOpen}
        title="Exit this practice test?"
        body={exitDialogBody}
        cancelLabel="Stay in Test"
        confirmLabel={practiceStage !== null ? "Exit to Practice Test" : "Exit to Home"}
        confirmVariant="destructive"
        onCancel={handleCancelExit}
        onConfirm={handleConfirmExit}
      />
    </div>
  );
}
