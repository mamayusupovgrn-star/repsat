import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { QuestionAsset, RunType } from "../data/schemas/question-schema";
import { getQuestionBank } from "../data/questions";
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
import { ExamHeader } from "../components/exam/ExamHeader";
import { ExamFooter } from "../components/exam/ExamFooter";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { SplitPane } from "../components/exam/SplitPane";
import { PassagePane } from "../components/exam/PassagePane";
import { QuestionPane } from "../components/exam/QuestionPane";
import { DiagramZoomModal } from "../components/exam/DiagramZoomModal";
import {
  INITIAL_CALCULATOR_STATE,
  ScientificCalculator,
  type CalculatorState,
} from "../components/tools/ScientificCalculator";
import { ReferenceSheetModal } from "../components/tools/ReferenceSheetModal";
import { CheckYourWorkScreen } from "../components/summary/CheckYourWorkScreen";
import {
  ModuleSummaryScreen,
  type ToolUsageStats,
} from "../components/summary/ModuleSummaryScreen";
import { MiniRunCompleteScreen } from "../components/summary/MiniRunCompleteScreen";

export interface ExamRunPageProps {
  runType: RunType;
}

interface QuestionAttemptState {
  answer: string | null;
  flagged: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  crossOutUndoStack: Array<Array<"A" | "B" | "C" | "D">>;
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

function resolveInitialTimingMode(
  runType: RunType,
  modeParam: string | null,
): "timed" | "untimed" {
  if (runType === "intro") return "untimed";
  return modeParam === "untimed" ? "untimed" : "timed";
}

export function ExamRunPage({ runType }: ExamRunPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bank = getQuestionBank(runType);
  const totalQuestions = bank.questions.length;

  // Capture launch timestamp once per run so elapsed time and deadline share the exact origin.
  const [startedAtEpochMs, setStartedAtEpochMs] = useState<number>(() =>
    Date.now(),
  );

  // Mode Lock: captured once on run launch so changing query params mid-run never switches modes.
  const [timingMode, setTimingMode] = useState<"timed" | "untimed">(() =>
    resolveInitialTimingMode(runType, searchParams.get("mode")),
  );

  // Anti-pause deadline timestamp: stored once per run launch, never mutated or paused.
  const [deadlineEpochMs, setDeadlineEpochMs] = useState<number | null>(() => {
    const initialMode = resolveInitialTimingMode(
      runType,
      searchParams.get("mode"),
    );
    if (initialMode !== "timed" || bank.defaultDurationSeconds === null) {
      return null;
    }
    return createDeadlineEpochMs(
      startedAtEpochMs,
      bank.defaultDurationSeconds,
    );
  });

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() =>
    deadlineEpochMs === null
      ? null
      : computeRemainingSeconds(deadlineEpochMs, Date.now()),
  );

  const [timerHidden, setTimerHidden] = useState(false);
  const [fiveMinAlertVisible, setFiveMinAlertVisible] = useState(false);
  const fiveMinAlertShownRef = useRef(false);
  const [isExpired, setIsExpired] = useState(false);

  const [view, setView] = useState<"question" | "check-your-work" | "submitted">(
    "question",
  );
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<RunSubmissionResult | null>(null);
  const submissionLockRef = useRef(false);

  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [attempts, setAttempts] = useState<
    Record<string, QuestionAttemptState>
  >({});
  const attemptsRef = useRef(attempts);
  attemptsRef.current = attempts;

  const [highlights, setHighlights] = useState<
    Record<string, HighlightRecord[]>
  >({});
  const [crossOutMode, setCrossOutMode] = useState(false);
  const [dismissedHints, setDismissedHints] = useState<string[]>([]);
  const [tipsSkipped, setTipsSkipped] = useState(false);
  const [toolUsage, setToolUsage] =
    useState<ToolUsageStats>(INITIAL_TOOL_USAGE);

  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [referenceSheetOpen, setReferenceSheetOpen] = useState(false);
  const [calculatorState, setCalculatorState] = useState<CalculatorState>(
    INITIAL_CALCULATOR_STATE,
  );
  const [topPanel, setTopPanel] = useState<"calculator" | "reference">(
    "calculator",
  );
  const [zoomedAssetState, setZoomedAssetState] = useState<{
    asset: QuestionAsset;
    triggerEl: HTMLElement | null;
  } | null>(null);

  const prevRunTypeRef = useRef<RunType>(runType);

  const resetRunState = useCallback(
    (nextMode: "timed" | "untimed", durationSeconds: number | null) => {
      const freshStart = Date.now();
      const freshDeadline =
        nextMode === "timed" && durationSeconds !== null
          ? createDeadlineEpochMs(freshStart, durationSeconds)
          : null;

      submissionLockRef.current = false;
      fiveMinAlertShownRef.current = false;
      setStartedAtEpochMs(freshStart);
      setTimingMode(nextMode);
      setDeadlineEpochMs(freshDeadline);
      setRemainingSeconds(
        freshDeadline === null
          ? null
          : computeRemainingSeconds(freshDeadline, freshStart),
      );
      setTimerHidden(false);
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
      setZoomedAssetState(null);
      setToolUsage(INITIAL_TOOL_USAGE);
    },
    [],
  );

  // When switching between /run/intro, /run/rw, or /run/math while mounted, reset cleanly for the new module
  useEffect(() => {
    if (prevRunTypeRef.current === runType) return;
    prevRunTypeRef.current = runType;
    const nextBank = getQuestionBank(runType);
    const nextMode = resolveInitialTimingMode(runType, searchParams.get("mode"));
    resetRunState(nextMode, nextBank.defaultDurationSeconds);
  }, [runType, searchParams, resetRunState]);

  const handleOneMoreRun = useCallback(() => {
    resetRunState(timingMode, bank.defaultDurationSeconds);
  }, [resetRunState, timingMode, bank.defaultDurationSeconds]);

  const isLocked = isExpired || view === "submitted";

  const finalizeRun = useCallback(
    (expiredByTimer: boolean) => {
      if (submissionLockRef.current) return;
      submissionLockRef.current = true;

      const result = scoreCompletedRun({
        bank,
        timingMode,
        attempts: attemptsRef.current,
        startedAtEpochMs,
        submittedAtEpochMs: Date.now(),
        expiredByTimer,
      });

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
    [bank, timingMode, startedAtEpochMs],
  );

  const finalizeRunRef = useRef(finalizeRun);
  finalizeRunRef.current = finalizeRun;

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
      navigate("/");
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
    navigate("/");
  }, [navigate]);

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
    timingMode === "timed"
      ? "Timed runs cannot be paused. Exiting now will mark this run as incomplete and return you to the homepage."
      : "Leaving now will return you to the homepage.";

  const submitDialogTitle =
    runType === "intro" ? "Finish the Intro Mini-Run?" : "Submit this module?";

  const submitDialogBody =
    runType === "intro"
      ? "This introductory run is unscored. You can still review the 4 answers on the next screen."
      : unansweredCount === 0
        ? "Once you submit, your answers are locked and you will see your practice summary."
        : `You have ${unansweredCount} unanswered ${
            unansweredCount === 1 ? "question" : "questions"
          }. Once you submit, your answers are locked and you will see your practice summary.`;

  const submitDialogCancelLabel =
    runType === "intro" ? "Keep Exploring" : "Keep Reviewing";
  const submitDialogConfirmLabel =
    runType === "intro" ? "Finish Intro Run" : "Submit Module";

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
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <ExamHeader
        runType={runType}
        moduleTitle={bank.title}
        timingMode={timingMode}
        currentQuestionNumber={currentQuestionNumber}
        totalQuestions={totalQuestions}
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
        showMathTools={showMathTools}
        calculatorOpen={calculatorOpen && showMathTools && !isLocked}
        referenceSheetOpen={referenceSheetOpen && showMathTools && !isLocked}
        onToggleCalculator={handleToggleCalculator}
        onToggleReferenceSheet={handleToggleReferenceSheet}
        onRequestExit={handleRequestExit}
      />

      {view === "submitted" && submissionResult ? (
        <main className="flex w-full flex-1 flex-col bg-[var(--color-bg-page)]">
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
            />
          )}
        </main>
      ) : view === "check-your-work" ? (
        <main className="flex w-full flex-1 flex-col bg-[var(--color-bg-page)]">
          <CheckYourWorkScreen
            moduleTitle={bank.title}
            runType={runType}
            questions={bank.questions}
            attempts={attempts}
            disabled={isLocked}
            onSelectQuestion={handleSelectQuestion}
            onBackToQuestions={handleBackToQuestions}
            onRequestSubmit={handleRequestSubmit}
          />
        </main>
      ) : isSplitLayout ? (
        <main className="flex w-full flex-1 flex-col bg-[var(--color-bg-page)]">
          <SplitPane
            leftLabel={
              currentQuestion.section === "rw" ? "Passage" : "Figure / Table"
            }
            rightLabel="Question"
            left={
              <PassagePane
                questionId={currentQuestionId}
                passage={currentQuestion.passage}
                assets={currentQuestion.assets}
                enableHighlights={currentQuestion.section === "rw"}
                highlights={currentHighlights}
                disabled={isLocked}
                onAddHighlight={handleAddHighlight}
                onUpdateHighlight={handleUpdateHighlight}
                onDeleteHighlight={handleDeleteHighlight}
                onZoomAsset={handleZoomAsset}
              />
            }
            right={questionPaneElement}
          />
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center gap-5 px-4 py-6 md:px-6 md:py-8">
          <section
            aria-label="Math question workspace"
            className="mx-auto w-full max-w-[760px] rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 md:p-6"
          >
            {questionPaneElement}
          </section>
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
        />
      )}

      <ScientificCalculator
        isOpen={calculatorOpen && showMathTools && !isLocked}
        state={calculatorState}
        onStateChange={setCalculatorState}
        onClose={handleCloseCalculator}
        zIndex={topPanel === "calculator" ? 41 : 40}
        onBringToFront={() => setTopPanel("calculator")}
      />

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
        title="Exit this practice run?"
        body={exitDialogBody}
        cancelLabel="Stay in Run"
        confirmLabel="Exit to Home"
        confirmVariant="destructive"
        onCancel={handleCancelExit}
        onConfirm={handleConfirmExit}
      />
    </div>
  );
}
