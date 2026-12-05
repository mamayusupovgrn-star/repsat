import { useEffect, useState } from "react";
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
    <section aria-labelledby="resume-run-heading" className="h-resume">
      <div className="h-resume-inner">
        <div className="min-w-0">
          <h2
            id="resume-run-heading"
            className="m-0 text-[17px] font-semibold leading-snug"
          >
            You have an unfinished practice run.
          </h2>

          <p className="m-0 mt-0.5 text-[15px] leading-[1.5] text-white/80">
            <span className="font-medium text-white">{moduleTitle}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>
              {activeRun.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
            </span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {activeRun.timingMode === "timed" && remainingSeconds !== null ? (
              isExpiredTimed ? (
                <span className="font-semibold text-[var(--signal)]">
                  Time expired — open to view submitted summary
                </span>
              ) : (
                <span>
                  <strong className="ui-tabular font-semibold text-white">
                    {formatSecondsMMSS(remainingSeconds)}
                  </strong>{" "}
                  remaining
                </span>
              )
            ) : (
              <span className="ui-tabular">
                Untimed · Question {activeRun.currentIndex + 1}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-none border-0 px-5 text-[15px] font-semibold h-resume-primary"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRequestDiscard}
            className="inline-flex min-h-[44px] items-center justify-center rounded-none border-0 ui-btn-secondary px-5 text-[15px] font-semibold"
          >
            Discard
          </button>
        </div>
      </div>
    </section>
  );
}
