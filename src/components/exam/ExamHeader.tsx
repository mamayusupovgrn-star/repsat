import { useId } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
  LogOut,
  X,
} from "lucide-react";
import { TimerDisplay } from "./TimerDisplay";
import { DirectionsPanel } from "./DirectionsPanel";

export interface ExamHeaderProps {
  runType: "intro" | "rw" | "math";
  moduleTitle: string;
  timingMode: "timed" | "untimed";
  currentQuestionNumber: number;
  totalQuestions: number;
  /** The module's time limit, for the directions */
  durationSeconds?: number | null;
  remainingSeconds: number | null;
  timerHidden: boolean;
  onToggleTimerHidden: () => void;
  directionsOpen: boolean;
  onToggleDirections: () => void;
  onCloseDirections: () => void;
  fiveMinAlertVisible: boolean;
  onDismissFiveMinAlert: () => void;
  isExpired: boolean;
  isLocked?: boolean;
  showMathTools: boolean;
  calculatorOpen?: boolean;
  referenceSheetOpen?: boolean;
  onToggleCalculator?: () => void;
  onToggleReferenceSheet?: () => void;
  onRequestExit: () => void;
}

export function ExamHeader({
  runType,
  moduleTitle,
  timingMode,
  currentQuestionNumber,
  totalQuestions,
  durationSeconds = null,
  remainingSeconds,
  timerHidden,
  onToggleTimerHidden,
  directionsOpen,
  onToggleDirections,
  onCloseDirections,
  fiveMinAlertVisible,
  onDismissFiveMinAlert,
  isExpired,
  isLocked,
  showMathTools,
  calculatorOpen = false,
  referenceSheetOpen = false,
  onToggleCalculator,
  onToggleReferenceSheet,
  onRequestExit,
}: ExamHeaderProps) {
  const directionsPanelId = useId();
  const locked = isLocked ?? isExpired;

  return (
    <div className="sticky top-0 z-30 w-full">
      <header className="w-full x-bar px-4 py-2.5 md:px-6">
        <div className="mx-auto flex min-h-[44px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-3 gap-y-2 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {/* Left: Module title + Directions toggle */}
          <div className="flex min-w-0 items-center gap-3 md:justify-self-start">
            <h1 className="truncate text-[16px] font-bold leading-tight text-white">
              {moduleTitle}
            </h1>

            <button
              type="button"
              aria-expanded={directionsOpen}
              aria-controls={directionsPanelId}
              onClick={onToggleDirections}
              disabled={locked}
              className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-none px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                directionsOpen ? "x-chip x-chip-on font-bold" : "x-chip font-medium"
              }`}
            >
              <span>Directions</span>
              {directionsOpen ? (
                <ChevronUp size={18} strokeWidth={2} aria-hidden="true" />
              ) : (
                <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Center: Timer / Untimed Label */}
          <div className="md:justify-self-center">
            <TimerDisplay
              timingMode={timingMode}
              runType={runType}
              currentQuestionNumber={currentQuestionNumber}
              totalQuestions={totalQuestions}
              remainingSeconds={remainingSeconds}
              timerHidden={timerHidden}
              onToggleHidden={onToggleTimerHidden}
            />
          </div>

          {/* Right: Math Tools + Exit Test */}
          <div className="flex flex-wrap items-center justify-end gap-2 md:justify-self-end">
            {showMathTools && (
              <>
                <button
                  type="button"
                  aria-pressed={calculatorOpen}
                  disabled={locked}
                  onClick={() => onToggleCalculator?.()}
                  title="Calculator"
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-none px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                    calculatorOpen ? "x-chip x-chip-on font-bold" : "x-chip font-medium"
                  }`}
                >
                  <Calculator size={18} strokeWidth={2} aria-hidden="true" />
                  <span className="max-xl:sr-only">Calculator</span>
                </button>

                <button
                  type="button"
                  aria-pressed={referenceSheetOpen}
                  disabled={locked}
                  onClick={() => onToggleReferenceSheet?.()}
                  title="Reference Sheet"
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-none px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                    referenceSheetOpen
                      ? "x-chip x-chip-on font-bold"
                      : "x-chip font-medium"
                  }`}
                >
                  <BookOpen size={18} strokeWidth={2} aria-hidden="true" />
                  <span className="max-xl:sr-only">Reference Sheet</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onRequestExit}
              title="Exit Test"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-none x-chip px-3.5 py-2 text-[14px] font-medium md:min-h-[40px]"
            >
              <LogOut size={18} strokeWidth={2} aria-hidden="true" />
              <span className="max-xl:sr-only">Exit Test</span>
            </button>
          </div>
        </div>
      </header>

      <DirectionsPanel
        runType={runType}
        isOpen={directionsOpen}
        onClose={onCloseDirections}
        panelId={directionsPanelId}
        totalQuestions={totalQuestions}
        durationSeconds={durationSeconds}
      />

      {fiveMinAlertVisible && !isExpired && (
        <div
          role="status"
          aria-live="polite"
          className="w-full bg-[var(--signal)] px-4 py-2.5 md:px-6"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 text-[14px] font-semibold text-[var(--ink)]">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              <span>5 minutes remaining.</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss 5-minute alert"
              onClick={onDismissFiveMinAlert}
              className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-none text-[var(--ink)] transition-colors hover:bg-black/10"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
