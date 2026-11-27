import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Clock } from "lucide-react";
import {
  canHideTimer,
  computeRemainingSeconds,
  createDeadlineEpochMs,
  FIVE_MINUTE_WARNING_SECONDS,
  MATH_DURATION_SECONDS,
  RW_DURATION_SECONDS,
} from "../engine/timer-engine";
import { ExamHeader } from "../components/exam/ExamHeader";
import { ExamFooter } from "../components/exam/ExamFooter";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";

export interface ExamRunPageProps {
  runType: "intro" | "rw" | "math";
}

interface ModuleConfig {
  title: string;
  totalQuestions: number;
  durationSeconds: number | null;
}

const MODULE_CONFIGS: Record<"intro" | "rw" | "math", ModuleConfig> = {
  intro: {
    title: "Intro Mini-Run",
    totalQuestions: 4,
    durationSeconds: null,
  },
  rw: {
    title: "Reading & Writing Module",
    totalQuestions: 27,
    durationSeconds: RW_DURATION_SECONDS,
  },
  math: {
    title: "Math Module",
    totalQuestions: 22,
    durationSeconds: MATH_DURATION_SECONDS,
  },
};

export function ExamRunPage({ runType }: ExamRunPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const config = MODULE_CONFIGS[runType];

  // Mode Lock: captured once on initial mount so changing query params mid-run never switches modes.
  const [timingMode] = useState<"timed" | "untimed">(() => {
    if (runType === "intro") return "untimed";
    return searchParams.get("mode") === "untimed" ? "untimed" : "timed";
  });

  // Anti-pause deadline timestamp: stored once on launch, never mutated or paused.
  const [deadlineEpochMs] = useState<number | null>(() => {
    if (timingMode !== "timed" || config.durationSeconds === null) {
      return null;
    }
    return createDeadlineEpochMs(Date.now(), config.durationSeconds);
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

  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [placeholderNotice, setPlaceholderNotice] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (timingMode !== "timed" || deadlineEpochMs === null) {
      return;
    }

    const syncTimer = (): boolean => {
      const remaining = computeRemainingSeconds(deadlineEpochMs, Date.now());
      setRemainingSeconds(remaining);

      if (remaining === 0) {
        setIsExpired(true);
        setTimerHidden(false);
        setFiveMinAlertVisible(false);
        setDirectionsOpen(false);
        setExitDialogOpen(false);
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
  }, [timingMode, deadlineEpochMs]);

  const handleToggleTimerHidden = useCallback(() => {
    if (isExpired) return;
    if (
      timingMode === "timed" &&
      remainingSeconds !== null &&
      !canHideTimer(remainingSeconds)
    ) {
      setTimerHidden(false);
      return;
    }
    setTimerHidden((prev) => !prev);
  }, [isExpired, timingMode, remainingSeconds]);

  const handleToggleDirections = useCallback(() => {
    if (isExpired) return;
    setDirectionsOpen((prev) => !prev);
  }, [isExpired]);

  const handleCloseDirections = useCallback(() => {
    setDirectionsOpen(false);
  }, []);

  const handleDismissFiveMinAlert = useCallback(() => {
    setFiveMinAlertVisible(false);
  }, []);

  const handleRequestExit = useCallback(() => {
    setExitDialogOpen(true);
  }, []);

  const handleCancelExit = useCallback(() => {
    setExitDialogOpen(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setExitDialogOpen(false);
    navigate("/");
  }, [navigate]);

  const handleBack = useCallback(() => {
    if (isExpired) return;
    setPlaceholderNotice(null);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, [isExpired]);

  const handleNext = useCallback(() => {
    if (isExpired) return;
    if (currentIndex < config.totalQuestions - 1) {
      setPlaceholderNotice(null);
      setCurrentIndex((prev) => Math.min(config.totalQuestions - 1, prev + 1));
    } else {
      setPlaceholderNotice(
        "Check Your Work screen will be wired in Stage 7.",
      );
    }
  }, [isExpired, currentIndex, config.totalQuestions]);

  const handleQuestionButtonClick = useCallback(() => {
    if (isExpired) return;
    setPlaceholderNotice((prev) =>
      prev === "Question navigator grid will be wired in Stage 5."
        ? null
        : "Question navigator grid will be wired in Stage 5.",
    );
  }, [isExpired]);

  const currentQuestionNumber = currentIndex + 1;
  const showMathTools =
    runType === "math" || (runType === "intro" && currentIndex >= 2);

  const exitDialogBody =
    timingMode === "timed"
      ? "Timed runs cannot be paused. Exiting now will mark this run as incomplete and return you to the homepage."
      : "Leaving now will return you to the homepage.";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)]">
      <ExamHeader
        runType={runType}
        moduleTitle={config.title}
        timingMode={timingMode}
        currentQuestionNumber={currentQuestionNumber}
        totalQuestions={config.totalQuestions}
        remainingSeconds={remainingSeconds}
        timerHidden={timerHidden}
        onToggleTimerHidden={handleToggleTimerHidden}
        directionsOpen={directionsOpen}
        onToggleDirections={handleToggleDirections}
        onCloseDirections={handleCloseDirections}
        fiveMinAlertVisible={fiveMinAlertVisible}
        onDismissFiveMinAlert={handleDismissFiveMinAlert}
        isExpired={isExpired}
        showMathTools={showMathTools}
        onRequestExit={handleRequestExit}
      />

      <main className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center gap-5 px-4 py-8 md:px-6">
        {isExpired && (
          <div
            role="alert"
            className="mx-auto flex w-full max-w-[760px] flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-5 py-4 text-[15px] font-medium text-[var(--color-error-text)]"
          >
            <div className="flex items-center gap-2.5">
              <Clock size={20} strokeWidth={2} aria-hidden="true" />
              <span>Time expired — your module was submitted automatically.</span>
            </div>

            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-4 py-2 text-[14px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              Back to Home
            </Link>
          </div>
        )}

        <section
          aria-label="Exam workspace placeholder"
          className="mx-auto w-full max-w-[760px] rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-medium text-[var(--color-text-secondary)]">
              {config.title}
            </span>

            <span className="inline-block rounded bg-[var(--color-brand-soft)] px-2.5 py-1 text-[13px] font-medium text-[var(--color-brand-navy)]">
              {timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
            </span>
          </div>

          <h2 className="mt-4 text-[22px] font-bold leading-[1.3] text-[var(--color-brand-navy)]">
            Question {currentQuestionNumber} of {config.totalQuestions}
          </h2>

          <p className="mt-3 text-[16px] font-normal leading-[1.6] text-[var(--color-text-primary)]">
            Question engine and split-screen layout will be wired in Stage 4.
          </p>

          {placeholderNotice && !isExpired && (
            <p className="mt-3 rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-3.5 py-2.5 text-[14px] font-medium text-[var(--color-brand-navy)]">
              {placeholderNotice}
            </p>
          )}
        </section>
      </main>

      <ExamFooter
        currentIndex={currentIndex}
        totalQuestions={config.totalQuestions}
        isLocked={isExpired}
        onBack={handleBack}
        onNext={handleNext}
        onQuestionButtonClick={handleQuestionButtonClick}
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
