import { Clock, Eye, EyeOff } from "lucide-react";
import {
  canHideTimer,
  FIVE_MINUTE_WARNING_SECONDS,
  formatSecondsMMSS,
} from "../../engine/timer-engine";

export interface TimerDisplayProps {
  timingMode: "timed" | "untimed";
  runType: "intro" | "rw" | "math";
  currentQuestionNumber: number;
  totalQuestions: number;
  remainingSeconds: number | null;
  timerHidden: boolean;
  onToggleHidden: () => void;
}

export function TimerDisplay({
  timingMode,
  runType,
  currentQuestionNumber,
  totalQuestions,
  remainingSeconds,
  timerHidden,
  onToggleHidden,
}: TimerDisplayProps) {
  if (runType === "intro") {
    return (
      <div className="flex items-center justify-center">
        <span className="text-[15px] font-medium text-[var(--color-brand-navy)]">
          Question {currentQuestionNumber} of {totalQuestions} · Untimed
        </span>
      </div>
    );
  }

  if (timingMode === "untimed") {
    return (
      <div className="flex items-center justify-center">
        <span className="text-[15px] font-medium text-[var(--color-brand-navy)]">
          Untimed Practice
        </span>
      </div>
    );
  }

  const seconds = remainingSeconds ?? 0;
  const isWarning = seconds <= FIVE_MINUTE_WARNING_SECONDS;
  const allowHide = canHideTimer(seconds);

  if (isWarning) {
    return (
      <div className="flex items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-warning-text)] bg-[var(--color-warning-bg)] px-2.5 py-1 text-[var(--color-warning-text)]">
          <Clock size={18} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">5 minutes or less remaining: </span>
          <span className="tabular-timer inline-block min-w-[72px] text-center text-[20px] leading-none">
            {formatSecondsMMSS(seconds)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5">
      {timerHidden ? (
        <>
          <span className="inline-block min-w-[92px] text-center text-[14px] font-medium text-[var(--color-text-secondary)]">
            Timer hidden
          </span>
          {allowHide && (
            <button
              type="button"
              aria-label="Show timer"
              onClick={onToggleHidden}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] md:min-h-[40px]"
            >
              <Eye size={18} strokeWidth={2} aria-hidden="true" />
              <span>Show Timer</span>
            </button>
          )}
        </>
      ) : (
        <>
          <span className="tabular-timer inline-block min-w-[72px] text-center text-[20px] leading-none text-[var(--color-brand-navy)]">
            {formatSecondsMMSS(seconds)}
          </span>
          {allowHide && (
            <button
              type="button"
              aria-label="Hide timer"
              onClick={onToggleHidden}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] md:min-h-[40px]"
            >
              <EyeOff size={18} strokeWidth={2} aria-hidden="true" />
              <span>Hide</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
