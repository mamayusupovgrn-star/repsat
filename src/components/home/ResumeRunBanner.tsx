import { useEffect, useState } from "react";
import { Clock, RotateCcw } from "lucide-react";
import {
  computeRemainingSeconds,
  formatSecondsMMSS,
} from "../../engine/timer-engine";
import type { ActiveRunState } from "../../storage/storage-schema";

export interface ResumeRunBannerProps {
  activeRun: ActiveRunState;
  onResume: () => void;
  onRequestDiscard: () => void;
}

function getModuleDisplayTitle(runType: ActiveRunState["runType"]): string {
  if (runType === "intro") return "Intro Mini-Run";
  if (runType === "rw") return "Reading & Writing Module";
  return "Math Module";
}

export function ResumeRunBanner({
  activeRun,
  onResume,
  onRequestDiscard,
}: ResumeRunBannerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() => {
    if (
      activeRun.timingMode !== "timed" ||
      activeRun.deadlineEpochMs === null
    ) {
      return null;
    }
    return computeRemainingSeconds(activeRun.deadlineEpochMs, Date.now());
  });

  useEffect(() => {
    if (
      activeRun.timingMode !== "timed" ||
      activeRun.deadlineEpochMs === null
    ) {
      setRemainingSeconds(null);
      return;
    }

    const deadline = activeRun.deadlineEpochMs;
    const syncRemaining = () => {
      setRemainingSeconds(computeRemainingSeconds(deadline, Date.now()));
    };

    syncRemaining();
    const intervalId = window.setInterval(syncRemaining, 1000);
    window.addEventListener("focus", syncRemaining);
    document.addEventListener("visibilitychange", syncRemaining);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncRemaining);
      document.removeEventListener("visibilitychange", syncRemaining);
    };
  }, [activeRun.timingMode, activeRun.deadlineEpochMs]);

  const moduleTitle = getModuleDisplayTitle(activeRun.runType);
  const isExpiredTimed =
    activeRun.timingMode === "timed" &&
    remainingSeconds !== null &&
    remainingSeconds === 0;

  return (
    <section
      aria-labelledby="resume-run-heading"
      className="mx-auto mt-4 w-full max-w-[1040px] px-4 md:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[var(--color-warning-text)] border-l-4 bg-[var(--color-warning-bg)] px-4 py-3.5 md:px-5 md:py-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            {activeRun.timingMode === "timed" ? (
              <Clock
                size={20}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 text-[var(--color-warning-text)]"
              />
            ) : (
              <RotateCcw
                size={20}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 text-[var(--color-warning-text)]"
              />
            )}
            <h2
              id="resume-run-heading"
              className="text-[16px] font-bold leading-snug text-[var(--color-brand-navy)]"
            >
              You have an unfinished practice run.
            </h2>
          </div>

          <p className="text-[14px] font-normal leading-[1.5] text-[var(--color-text-primary)]">
            <span className="font-medium">{moduleTitle}</span>
            <span className="mx-1.5">·</span>
            <span>
              {activeRun.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
            </span>
            <span className="mx-1.5">·</span>
            {activeRun.timingMode === "timed" && remainingSeconds !== null ? (
              isExpiredTimed ? (
                <span className="font-bold text-[var(--color-error-text)]">
                  Time expired — open to view submitted summary
                </span>
              ) : (
                <span>
                  <strong className="font-bold [font-variant-numeric:tabular-nums]">
                    {formatSecondsMMSS(remainingSeconds)}
                  </strong>{" "}
                  remaining
                </span>
              )
            ) : (
              <span>Untimed · Question {activeRun.currentIndex + 1}</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-[18px] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRequestDiscard}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-error-text)] transition-colors hover:bg-[var(--color-error-bg)]"
          >
            Discard
          </button>
        </div>
      </div>
    </section>
  );
}
