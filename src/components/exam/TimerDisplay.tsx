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
  /** The test is submitted or out of time: the clock is frozen, so the Hide and Show button is off */
  locked?: boolean;
}

export function TimerDisplay({
  timingMode,
  runType,
  currentQuestionNumber,
  totalQuestions,
  remainingSeconds,
  timerHidden,
  onToggleHidden,
  locked = false,
}: TimerDisplayProps) {
  if (runType === "intro") {
    return (
      <div className="flex items-center justify-center">
        <span className="inline-flex min-h-[36px] items-center x-label px-3.5 py-1 text-[14px] font-medium max-[37.5rem]:min-h-0 max-[37.5rem]:bg-transparent max-[37.5rem]:px-0 max-[37.5rem]:py-0">
          Question {currentQuestionNumber} of {totalQuestions} · Untimed
        </span>
      </div>
    );
  }

  if (timingMode === "untimed") {
    return (
      <div className="flex items-center justify-center">
        <span className="inline-flex min-h-[36px] items-center x-label px-3.5 py-1 text-[14px] font-medium max-[37.5rem]:min-h-0 max-[37.5rem]:bg-transparent max-[37.5rem]:px-0 max-[37.5rem]:py-0">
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
        <div className="inline-flex min-h-[40px] items-center gap-1.5 x-timer-warn px-3.5 py-1 max-[37.5rem]:-mr-2 max-[37.5rem]:min-h-[28px] max-[37.5rem]:py-0 max-[37.5rem]:px-2">
          <Clock size={18} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">5 minutes or less remaining: </span>
          <span className="tabular-timer inline-block min-w-[72px] text-center text-[22px] leading-none">
            {formatSecondsMMSS(seconds)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 max-[37.5rem]:contents">
      {timerHidden ? (
        <>
          <span className="inline-block min-w-[92px] text-center text-[14px] font-medium text-[var(--ink-soft)]">
            Timer hidden
          </span>
          {allowHide && (
            <button
              type="button"
              aria-label="Show timer"
              title="Show timer"
              onClick={onToggleHidden}
              disabled={locked}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 x-chip px-3.5 py-2 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50 max-[37.5rem]:order-2 max-md:px-[13px] md:min-h-[40px]"
            >
              <Eye size={18} strokeWidth={2} aria-hidden="true" />
              <span className="max-md:sr-only">Show Timer</span>
            </button>
          )}
        </>
      ) : (
        <>
          <span className="tabular-timer inline-block min-w-[72px] text-center text-[22px] leading-none text-[var(--ink)]">
            {formatSecondsMMSS(seconds)}
          </span>
          {allowHide && (
            <button
              type="button"
              aria-label="Hide timer"
              title="Hide timer"
              onClick={onToggleHidden}
              disabled={locked}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 x-chip px-3.5 py-2 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50 max-[37.5rem]:order-2 max-md:px-[13px] md:min-h-[40px]"
            >
              <EyeOff size={18} strokeWidth={2} aria-hidden="true" />
              <span className="max-md:sr-only">Hide</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
