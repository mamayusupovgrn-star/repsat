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
      className="mx-auto mt-5 w-full max-w-[1120px] px-4 md:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 lg-resume-amber px-4 py-3.5 md:px-5 md:py-4 lg-reveal lg-stagger-0">
        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
          <span className="lg-resume-icon-well" aria-hidden="true">
            {activeRun.timingMode === "timed" ? (
              <Clock size={19} strokeWidth={2} />
            ) : (
              <RotateCcw size={19} strokeWidth={2} />
            )}
          </span>

          <div className="min-w-0 space-y-0.5">
            <h2
              id="resume-run-heading"
              className="text-[16px] font-bold leading-snug text-[#0F172A]"
            >
              You have an unfinished practice run.
            </h2>

            <p className="text-[14px] font-normal leading-[1.5] text-[#334155]">
              <span className="font-medium text-[#0F172A]">{moduleTitle}</span>
              <span className="mx-1.5">·</span>
              <span>
                {activeRun.timingMode === "timed" ? "Timed Mode" : "Untimed Mode"}
              </span>
              <span className="mx-1.5">·</span>
              {activeRun.timingMode === "timed" && remainingSeconds !== null ? (
                isExpiredTimed ? (
                  <span className="font-bold text-[#B91C1C]">
                    Time expired — open to view submitted summary
                  </span>
                ) : (
                  <span>
                    <strong className="lg-tabular font-bold text-[#0F172A]">
                      {formatSecondsMMSS(remainingSeconds)}
                    </strong>{" "}
                    remaining
                  </span>
                )
              ) : (
                <span className="lg-tabular">
                  Untimed · Question {activeRun.currentIndex + 1}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] lg-btn-primary px-[18px] py-2.5 text-[14px] font-medium"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRequestDiscard}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] lg-btn-secondary lg-btn-discard px-4 py-2.5 text-[14px] font-medium"
          >
            Discard
          </button>
        </div>
      </div>
    </section>
  );
}
