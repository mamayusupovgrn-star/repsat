import { useId, useRef } from "react";
import { AlertTriangle, BookOpen, Calculator, ChevronDown, ChevronUp, Highlighter, LogOut, X } from "lucide-react";
import { TimerDisplay } from "./TimerDisplay";
import { DirectionsPanel } from "./DirectionsPanel";
import { TestTitle } from "./TestTitle";
import { ToolButton } from "./ToolButton";

export interface ExamHeaderProps {
  runType: "intro" | "rw" | "math";
  moduleTitle: string;
  timingMode: "timed" | "untimed";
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
  /** Highlighting is on; undefined when there is no passage to highlight */
  highlighting?: boolean;
  onToggleHighlighting?: () => void;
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
  highlighting,
  onToggleHighlighting,
  showMathTools,
  calculatorOpen = false,
  referenceSheetOpen = false,
  onToggleCalculator,
  onToggleReferenceSheet,
  onRequestExit,
}: ExamHeaderProps) {
  const directionsPanelId = useId();
  const directionsRef = useRef<HTMLButtonElement>(null);
  const locked = isLocked ?? isExpired;

  return (
    <div className="sticky top-0 z-30 w-full">
      <header className="a-test-top">
        <div className="a-test-name">
          <h1>
            <TestTitle title={moduleTitle} />
          </h1>
          <button
            ref={directionsRef}
            type="button"
            className="a-test-directions"
            aria-expanded={directionsOpen}
            aria-controls={directionsPanelId}
            onClick={onToggleDirections}
            disabled={locked}
          >
            Directions
            {directionsOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>

        <TimerDisplay
          timingMode={timingMode}
          runType={runType}
          remainingSeconds={remainingSeconds}
          timerHidden={timerHidden}
          onToggleHidden={onToggleTimerHidden}
          locked={locked}
        />

        <div className="a-test-tools">
          {highlighting !== undefined && (
            <ToolButton icon={Highlighter} word="Highlights" pressed={highlighting} disabled={locked} onClick={onToggleHighlighting} />
          )}
          {showMathTools && (
            <>
              <ToolButton icon={Calculator} word="Calculator" pressed={calculatorOpen} disabled={locked} onClick={onToggleCalculator} />
              <ToolButton
                icon={BookOpen}
                word="Reference"
                name="Reference Sheet"
                pressed={referenceSheetOpen}
                disabled={locked}
                onClick={onToggleReferenceSheet}
              />
            </>
          )}
          <ToolButton icon={LogOut} word="Exit" name="Exit Test" onClick={onRequestExit} />
        </div>

        <DirectionsPanel
          runType={runType}
          isOpen={directionsOpen}
          onClose={() => {
            onCloseDirections();
            directionsRef.current?.focus();
          }}
          panelId={directionsPanelId}
          totalQuestions={totalQuestions}
          durationSeconds={durationSeconds}
        />
      </header>

      {fiveMinAlertVisible && !isExpired && (
        <div
          role="status"
          aria-live="polite"
          className="w-full bg-[var(--color-warning-bg)] px-4 py-2.5 md:px-6"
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
              className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--surface-2)]"
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
