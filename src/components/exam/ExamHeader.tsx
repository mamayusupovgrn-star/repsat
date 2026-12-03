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
      <header className="w-full border-b lg-glass-chrome px-4 py-2.5 md:px-6">
        <div className="mx-auto flex min-h-[44px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-3 gap-y-2 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {/* Left: Module title + Directions toggle */}
          <div className="flex min-w-0 items-center gap-3 md:justify-self-start">
            <h1 className="truncate text-[16px] font-bold leading-tight text-[#0F172A]">
              {moduleTitle}
            </h1>

            <button
              type="button"
              aria-expanded={directionsOpen}
              aria-controls={directionsPanelId}
              onClick={onToggleDirections}
              disabled={locked}
              className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                directionsOpen ? "lg-btn-active font-bold" : "lg-btn-secondary font-medium"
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

          {/* Right: Math Tools + Exit Run */}
          <div className="flex flex-wrap items-center justify-end gap-2 md:justify-self-end">
            {showMathTools && (
              <>
                <button
                  type="button"
                  aria-pressed={calculatorOpen}
                  disabled={locked}
                  onClick={() => onToggleCalculator?.()}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                    calculatorOpen ? "lg-btn-active font-bold" : "lg-btn-secondary font-medium"
                  }`}
                >
                  <Calculator size={18} strokeWidth={2} aria-hidden="true" />
                  <span>Calculator</span>
                </button>

                <button
                  type="button"
                  aria-pressed={referenceSheetOpen}
                  disabled={locked}
                  onClick={() => onToggleReferenceSheet?.()}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px] ${
                    referenceSheetOpen
                      ? "lg-btn-active font-bold"
                      : "lg-btn-secondary font-medium"
                  }`}
                >
                  <BookOpen size={18} strokeWidth={2} aria-hidden="true" />
                  <span>Reference Sheet</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onRequestExit}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] lg-btn-secondary px-3.5 py-2 text-[14px] font-medium md:min-h-[40px]"
            >
              <LogOut size={18} strokeWidth={2} aria-hidden="true" />
              <span>Exit Run</span>
            </button>
          </div>
        </div>
      </header>

      <DirectionsPanel
        runType={runType}
        isOpen={directionsOpen}
        onClose={onCloseDirections}
        panelId={directionsPanelId}
      />

      {fiveMinAlertVisible && !isExpired && (
        <div
          role="status"
          aria-live="polite"
          className="w-full border-b border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-4 py-2.5 md:px-6"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 text-[14px] font-medium text-[var(--color-warning-text)]">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              <span>5 minutes remaining.</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss 5-minute alert"
              onClick={onDismissFiveMinAlert}
              className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-warning-text)] transition-colors hover:bg-black/5"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
