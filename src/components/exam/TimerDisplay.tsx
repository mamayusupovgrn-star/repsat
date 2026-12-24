import { Clock } from "lucide-react";
import {
  canHideTimer,
  FIVE_MINUTE_WARNING_SECONDS,
  formatSecondsMMSS,
} from "../../engine/timer-engine";

export interface TimerDisplayProps {
  timingMode: "timed" | "untimed";
  runType: "intro" | "rw" | "math";
  remainingSeconds: number | null;
  timerHidden: boolean;
  onToggleHidden: () => void;
  /** The test is submitted or out of time: the clock is frozen, so the Hide and Show button is off */
  locked?: boolean;
}

export function TimerDisplay({
  timingMode,
  runType,
  remainingSeconds,
  timerHidden,
  onToggleHidden,
  locked = false,
}: TimerDisplayProps) {
  if (runType === "intro" || timingMode === "untimed") {
    return (
      <div className="a-test-clock">
        <span className="a-test-untimed">Untimed</span>
      </div>
    );
  }

  const seconds = remainingSeconds ?? 0;

  if (seconds <= FIVE_MINUTE_WARNING_SECONDS) {
    return (
      <div className="a-test-clock" data-warning="true">
        <span className="tabular-timer">
          <Clock size={18} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">5 minutes or less remaining: </span>
          <span>{formatSecondsMMSS(seconds)}</span>
        </span>
      </div>
    );
  }

  const name = timerHidden ? "Show timer" : "Hide timer";
  return (
    <div className="a-test-clock">
      {timerHidden ? (
        <span>
          <Clock size={22} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Timer hidden</span>
        </span>
      ) : (
        <span className="tabular-timer">{formatSecondsMMSS(seconds)}</span>
      )}
      {canHideTimer(seconds) && (
        <button type="button" aria-label={name} title={name} onClick={onToggleHidden} disabled={locked}>
          {timerHidden ? "Show" : "Hide"}
        </button>
      )}
    </div>
  );
}
