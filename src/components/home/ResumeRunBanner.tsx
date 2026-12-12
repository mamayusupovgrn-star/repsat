import { useEffect, useState } from "react";
import {
  computeRemainingSeconds,
  formatSecondsMMSS,
} from "../../engine/timer-engine";
import { getQuestionBank } from "../../data/questions";
import type { ActiveRunState } from "../../storage/storage-schema";

export interface ResumeRunBannerProps {
  activeRun: ActiveRunState;
  onResume: () => void;
  onRequestDiscard: () => void;
}

function getModuleDisplayTitle(
  runType: ActiveRunState["runType"],
  moduleNumber?: ActiveRunState["moduleNumber"],
): string {
  return getQuestionBank(runType, moduleNumber).title;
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

  const moduleTitle = getModuleDisplayTitle(activeRun.runType, activeRun.moduleNumber);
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
            className="h-resume-title"
          >
            You have an unfinished practice run.
          </h2>

          <p className="h-resume-meta">
            <span className="h-resume-strong">{moduleTitle}</span>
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
                <span className="h-resume-strong">
                  Time expired — open to view submitted summary
                </span>
              ) : (
                <span>
                  <strong className="ui-tabular h-resume-strong">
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

        <div className="h-resume-actions">
          <button
            type="button"
            onClick={onResume}
            className="rs-btn rs-btn-primary rs-btn-sm"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRequestDiscard}
            className="rs-btn rs-btn-ghost rs-btn-sm"
          >
            Discard
          </button>
        </div>
      </div>
    </section>
  );
}
